import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, sql } from "../../config/db.js";
import fs from "fs";

// ========== Get Branches ==========
export const getBranches = async (req, res, next) => {
  try {
    const query = "SELECT Br_Name FROM Gen_BranchDetails_P_Tbl";
    const result = await executeQuery(query);

    // Extract branch names from the result
    const branches = result.map((record) => record.Br_Name);

    APISuccess(res, "Branches retrieved successfully", { branches });
  } catch (err) {
    console.error("Error fetching branches:", err.message);
    next(createError(500, "Failed to fetch branch list from database."));
  }
};

// ========== Save Requirement ==========
export const saveRequirement = async (req, res, next) => {
  try {
    console.log("Received requirement save request");
    console.log("Body:", req.body);
    console.log("File:", req.file);

    const { branchName, refNo, regDate, screen, url, description, user } =
      req.body;

    // Validate required fields
    if (
      !branchName ||
      !refNo ||
      !regDate ||
      !screen ||
      !url ||
      !description ||
      !user
    ) {
      return next(createError(400, "All required fields must be provided."));
    }

    // Get screenshot filename if file was uploaded (not full path)
    const screenshotPath = req.file ? req.file.filename : null;

    const query = `
      INSERT INTO [dbo].[Requirement_Tbl]
        ([Cmp_Code], [RefNo], [RgDate], [Screen], [Url], [Descritpion], [Tester], [Screenshot])
      VALUES
        (@Cmp_Code, @RefNo, @RgDate, @Screen, @Url, @Descritpion, @Tester, @Screenshot)
    `;

    const params = [
      { name: "Cmp_Code", type: sql.VarChar(50), value: branchName },
      { name: "RefNo", type: sql.VarChar(50), value: refNo },
      { name: "RgDate", type: sql.VarChar(50), value: regDate },
      { name: "Screen", type: sql.VarChar(100), value: screen },
      { name: "Url", type: sql.VarChar(500), value: url },
      { name: "Descritpion", type: sql.VarChar(sql.MAX), value: description },
      { name: "Tester", type: sql.VarChar(50), value: user },
      { name: "Screenshot", type: sql.VarChar(500), value: screenshotPath },
    ];

    await executeQuery(query, params);

    console.log("Requirement saved successfully");
    APISuccess(res, "Requirement saved successfully!", {
      screenshotPath: screenshotPath,
    });
  } catch (err) {
    console.error("Error saving requirement:", err);

    // If there was an error and a file was uploaded, clean it up
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkErr) {
        console.error("Error deleting uploaded file:", unlinkErr);
      }
    }

    next(createError(500, "Failed to save requirement."));
  }
};

// ========== Get Unassigned Requirements (with Pagination) ==========
export const getUnassignedRequirements = async (req, res, next) => {
  console.log("GET unassigned requirements - Start");

  try {
    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 50;
    const offset = (page - 1) * pageSize;

    const query = `
      SELECT 
        Slno, Cmp_Code, RefNo, RgDate, Screen, Url, 
        Descritpion, Tester, Assignee, AssignedTo
      FROM Requirement_Tbl WITH (NOLOCK)
      WHERE (Assignee = '' OR Assignee IS NULL)
      ORDER BY Slno DESC
      OFFSET @offset ROWS
      FETCH NEXT @pageSize ROWS ONLY
    `;

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as TotalCount
      FROM Requirement_Tbl WITH (NOLOCK)
      WHERE (Assignee = '' OR Assignee IS NULL)
    `;

    const params = [
      { name: "offset", type: sql.Int, value: offset },
      { name: "pageSize", type: sql.Int, value: pageSize },
    ];

    console.log(
      "Executing paginated query - Page:",
      page,
      "PageSize:",
      pageSize
    );
    const startTime = Date.now();

    // Execute both queries
    const dataResult = await executeQuery(query, params);
    const countResult = await executeQuery(countQuery);

    const duration = Date.now() - startTime;
    const totalRecords = countResult[0].TotalCount;

    console.log(`Query completed in ${duration}ms`);
    console.log("Records found:", dataResult.length, "of", totalRecords);

    APISuccess(res, "Unassigned requirements retrieved successfully", {
      rows: dataResult || [],
      count: dataResult.length,
      totalRecords: totalRecords,
      currentPage: page,
      pageSize: pageSize,
      hasMore: offset + dataResult.length < totalRecords,
      duration: `${duration}ms`,
    });
  } catch (err) {
    console.error("Error in getUnassignedRequirements:", err.message);
    next(createError(500, "Failed to fetch unassigned requirements."));
  }
};

// ========== Get Users for Assignment (usertype = '') ==========
export const getUsersForAssignment = async (req, res, next) => {
  console.log("GET users for assignment - Start");

  try {
    const query = `
      SELECT Name FROM     UserMaster_M_Tbl
    `;

    console.log("Executing query:", query);
    const result = await executeQuery(query);

    console.log("AssignedTo users fetched successfully");
    console.log("Users count:", result.length);

    // Extract user names from the result
    const users = result.map((record) => record.User_Name);

    APISuccess(res, "Users retrieved successfully", {
      users: users,
      count: users.length,
    });
  } catch (err) {
    console.error("Error in getUsersForAssignment:", err.message);
    next(createError(500, "Failed to fetch users for assignment."));
  }
};

// ========== Assign Requirement ==========
export const assignRequirement = async (req, res, next) => {
  console.log("POST assign requirement - Start");
  console.log("Request body:", req.body);

  try {
    const { slno, assignee, assignedTo } = req.body;

    // Validate required fields
    if (!slno || !assignee || !assignedTo) {
      return next(
        createError(400, "Slno, Assignee, and AssignedTo are required.")
      );
    }

    const query = `
      UPDATE Requirement_Tbl WITH (ROWLOCK)
      SET 
        Assignee = @Assignee, 
        AssignedTo = @AssignedTo
      WHERE Slno = @Slno
      OPTION (FAST 1)
    `;

    const params = [
      { name: "Slno", type: sql.Int, value: parseInt(slno) },
      { name: "Assignee", type: sql.VarChar(50), value: assignee },
      { name: "AssignedTo", type: sql.VarChar(50), value: assignedTo },
    ];

    console.log("Executing optimized update query for Slno:", slno);
    const startTime = Date.now();

    const result = await executeQuery(query, params);

    const duration = Date.now() - startTime;
    console.log(`Update completed in ${duration}ms`);

    APISuccess(res, "Requirement assigned successfully!", {
      duration: `${duration}ms`,
    });
  } catch (err) {
    console.error("Error in assignRequirement:", err.message);
    next(createError(500, "Failed to assign requirement."));
  }
};

// ========== Get Requirements for Tester (Status <> 'C') ==========
export const getRequirementsForTester = async (req, res, next) => {
  console.log("GET requirements for tester - Start");

  try {
    const { user } = req.query;

    // Validate required parameter
    if (!user) {
      return next(createError(400, "User parameter is required."));
    }

    const query = `
      SELECT Slno, Cmp_Code, RefNo, RgDate, Screen, Url, Descritpion, Tester, Assignee, AssignedTo, DevelopmentStarus, Status, Remarks, Screenshot
      FROM Requirement_Tbl
      WHERE AssignedTo = @User AND Status <> 'C'
      ORDER BY Slno DESC
    `;

    const params = [{ name: "User", type: sql.VarChar(50), value: user }];

    console.log("Executing query for user:", user);
    const result = await executeQuery(query, params);

    console.log("Requirements fetched successfully");
    console.log("Rows found:", result.length);

    APISuccess(res, "Requirements retrieved successfully", {
      rows: result || [],
      count: result.length,
    });
  } catch (err) {
    console.error("Error in getRequirementsForTester:", err.message);
    next(createError(500, "Failed to fetch requirements for tester."));
  }
};

// ========== Update Requirement (DevelopmentStatus, Status, Remarks) ==========
export const updateRequirement = async (req, res, next) => {
  console.log("POST update requirement - Start");
  console.log("Request body:", req.body);

  try {
    const { refNo, developmentStatus, status, remarks } = req.body;

    // Validate required parameter
    if (!refNo) {
      return next(createError(400, "RefNo is required."));
    }

    const query = `
      UPDATE Requirement_Tbl
      SET DevelopmentStarus = @DevelopmentStarus, 
          Status = @Status, 
          Remarks = @Remarks
      WHERE RefNo = @RefNo
    `;

    const params = [
      { name: "RefNo", type: sql.VarChar(50), value: refNo },
      {
        name: "DevelopmentStarus",
        type: sql.VarChar(100),
        value: developmentStatus || "",
      },
      { name: "Status", type: sql.VarChar(50), value: status || "" },
      { name: "Remarks", type: sql.VarChar(sql.MAX), value: remarks || "" },
    ];

    console.log("Executing update query for RefNo:", refNo);
    const result = await executeQuery(query, params);

    console.log("Requirement updated successfully");

    APISuccess(res, "Requirement updated successfully!");
  } catch (err) {
    console.error("Error in updateRequirement:", err.message);
    next(createError(500, "Failed to update requirement."));
  }
};

// ========== Get Requirement Report (with Pagination) ==========
export const getRequirementReport = async (req, res, next) => {
  console.log("POST requirement report - Start");

  try {
    const { refNo, status, page = 1, pageSize = 10 } = req.body;

    console.log("Request body:", { refNo, status, page, pageSize });

    const offset = (page - 1) * pageSize;

    // Build dynamic WHERE clause based on filters
    let whereConditions = [];
    let params = [];

    if (refNo && refNo.trim()) {
      whereConditions.push(`RefNo LIKE @RefNo`);
      params.push({
        name: "RefNo",
        type: sql.VarChar(20),
        value: `%${refNo}%`,
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Get total count
    const countQuery = `
      SELECT COUNT(*) AS TotalCount
      FROM Requirement_Tbl
      ${whereClause}
    `;

    // Fetch paginated data
    const dataQuery = `
      SELECT 
        Slno, RefNo, RgDate, Status, Screen, Url, 
        Descritpion, Tester, Assignee, AssignedTo,
        DevelopmentStarus, Remarks, Screenshot, Cmp_Code
      FROM Requirement_Tbl
      ${whereClause}
      ORDER BY Slno DESC
      OFFSET @offset ROWS
      FETCH NEXT @pageSize ROWS ONLY
    `;

    console.log("Executing optimized paginated query");
    console.log(
      "Parameters - RefNo:",
      refNo || "(all)",
      "Status:",
      status || "(showing all)",
      "Page:",
      page
    );

    // Execute count query
    const countResult = await executeQuery(countQuery, params);
    const totalRecords = countResult[0].TotalCount;

    console.log(`Total records matching filter: ${totalRecords}`);

    // Execute data query only if there are records
    let paginatedResults = [];
    if (totalRecords > 0) {
      const dataParams = [
        ...params,
        { name: "offset", type: sql.Int, value: offset },
        { name: "pageSize", type: sql.Int, value: pageSize },
      ];

      console.log(
        "Executing data query with offset:",
        offset,
        "pageSize:",
        pageSize
      );
      paginatedResults = await executeQuery(dataQuery, dataParams);
      console.log("Data query returned:", paginatedResults.length, "records");
    }

    console.log(
      `Query executed successfully - Total: ${totalRecords}, Returning: ${paginatedResults.length} records for page ${page}`
    );

    const hasMore = offset + paginatedResults.length < totalRecords;

    APISuccess(res, "Requirement report retrieved successfully", {
      rows: paginatedResults,
      currentPage: page,
      pageSize: pageSize,
      hasMore: hasMore,
      totalRecords: totalRecords,
    });
  } catch (err) {
    console.error("Error in getRequirementReport:", err.message);
    next(createError(500, "Failed to fetch requirement report."));
  }
};

// ========== Get Max Number for Branch ==========
export const getMaxNumber = async (req, res, next) => {
  console.log("GET /api/reqinsert/maxnumber - Start");

  try {
    const { branchName } = req.query;

    // Validate required fields
    if (!branchName) {
      return res.status(400).json({
        success: false,
        message: "Branch Name is required.",
      });
    }

    console.log("Getting max number for branch:", branchName);

    // Execute stored procedure
    const query = "EXEC MaxNumber_Sp @Param1";
    const params = [
      {
        name: "Param1",
        type: sql.NVarChar,
        value: branchName,
      },
    ];

    console.log("Executing query:", query);
    console.log("Parameters:", params);

    const result = await executeQuery(query, params);

    console.log("Query executed successfully");
    console.log("Result:", result);

    // The stored procedure should return a single row with a max number
    const maxNumber = result && result.length > 0 ? result[0] : null;

    APISuccess(res, "Max number retrieved successfully", maxNumber);
  } catch (err) {
    console.error("Error in getMaxNumber:", err);
    console.error("Error stack:", err.stack);
    next(err);
  }
};
