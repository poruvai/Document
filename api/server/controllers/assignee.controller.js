import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, sql } from "../../config/db.js";

// Get requirements using stored procedure: Exec Requirement_Sp 'RefNo','1'
export const getRequirements = async (req, res, next) => {
  console.log("GET /api/assignee/requirements - Start");

  try {
    const { refNo } = req.query;
    const refNoValue = refNo || "";

    console.log("Executing Requirement_Sp with RefNo:", refNoValue);

    // Use EXEC to call the stored procedure directly
    const query = `EXEC Requirement_Sp @RefNo, @Pr`;
    const params = [
      { name: "RefNo", type: sql.VarChar(50), value: refNoValue },
      { name: "Pr", type: sql.VarChar(10), value: "1" },
    ];

    console.log("Executing query:", query, "with params:", params);

    const rows = await executeQuery(query, params);

    console.log("Requirements fetched successfully");
    console.log("Rows found:", rows?.length || 0);

    // Return data directly without wrapping
    res.json({
      success: true,
      rows: rows || [],
      count: rows?.length || 0,
    });
  } catch (err) {
    console.error("Error in getRequirements:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({
      success: false,
      message: "Failed to fetch requirements.",
      error: err.message,
    });
  }
};

// Get users for AssignedTo dropdown: exec [dbo].[sp_SelectUser] (1,1)
export const getAssignedToUsers = async (req, res, next) => {
  console.log("GET /api/assignee/users - Start");

  try {
    console.log("Executing sp_SelectUser");

    // Use EXEC to call the stored procedure directly
    const query = `EXEC sp_SelectUser @Param1, @Param2`;
    const params = [
      { name: "Param1", type: sql.Int, value: 1 },
      { name: "Param2", type: sql.Int, value: 1 },
    ];

    console.log("Executing query:", query, "with params:", params);

    const users = await executeQuery(query, params);

    console.log("AssignedTo users fetched successfully");
    console.log("Users found:", users?.length || 0);

    // Return data directly without wrapping
    res.json({
      success: true,
      users: users || [],
      count: users?.length || 0,
    });
  } catch (err) {
    console.error("Error in getAssignedToUsers:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users for assignment.",
      error: err.message,
    });
  }
};

// POST endpoint to assign requirement: Exec RequirementUpdate_Sp @RefNo, @AssignedTo, @Assignee
export const assignRequirement = async (req, res, next) => {
  console.log("POST /api/assignee/assign - Start");

  try {
    const { refNo, assignedTo, assignee } = req.body;

    // Validate required fields
    if (!refNo) {
      return res.status(400).json({
        success: false,
        message: "RefNo is required.",
      });
    }

    console.log(
      "Assigning requirement - RefNo:",
      refNo,
      "AssignedTo (dropdown):",
      assignedTo,
      "Assignee (login user):",
      assignee
    );

    // Execute RequirementUpdate_Sp with 3 parameters: @RefNo, @AssignedTo, @Assignee
    const query = `EXEC RequirementUpdate_Sp @RefNo, @AssignedTo, @Assignee`;
    const params = [
      { name: "RefNo", type: sql.VarChar(50), value: refNo.toString() },
      { name: "AssignedTo", type: sql.VarChar(50), value: assignedTo || "" },
      { name: "Assignee", type: sql.VarChar(50), value: assignee || "" },
    ];

    console.log("Executing query:", query, "with params:", params);

    const result = await executeQuery(query, params);
    console.log("Assignment completed successfully");
    console.log("Result rows:", result?.length || 0);

    // Return success response
    res.json({
      success: true,
      message: "Requirement assigned successfully!",
      data: result || [],
    });
  } catch (err) {
    console.error("Error in assignRequirement:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({
      success: false,
      message: "Failed to assign requirement.",
      error: err.message,
    });
  }
};

// POST endpoint to update assignee's demand: Exec AssineeRequirementUpdate_Sp @RefNo, @Demand
export const updateAssigneeDemand = async (req, res, next) => {
  console.log("POST /api/assignee/update-demand - Start");

  try {
    const { refNo, demand } = req.body;

    // Validate required fields
    if (!refNo) {
      return res.status(400).json({
        success: false,
        message: "RefNo is required.",
      });
    }

    if (!demand) {
      return res.status(400).json({
        success: false,
        message: "Demand is required.",
      });
    }

    console.log(
      "Updating assignee's demand - RefNo:",
      refNo,
      "Demand:",
      demand
    );

    // Execute AssineeRequirementUpdate_Sp with 2 parameters: @RefNo, @Demand
    const query = `EXEC AssineeRequirementUpdate_Sp @RefNo, @Demand`;
    const params = [
      { name: "RefNo", type: sql.VarChar(50), value: refNo.toString() },
      { name: "Demand", type: sql.NVarChar(sql.MAX), value: demand || "" },
    ];

    console.log("Executing query:", query, "with params:", params);

    const result = await executeQuery(query, params);
    console.log("Demand update completed successfully");
    console.log("Result rows:", result?.length || 0);

    // Return success response
    res.json({
      success: true,
      message: "Assignee's demand updated successfully!",
      data: result || [],
    });
  } catch (err) {
    console.error("Error in updateAssigneeDemand:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({
      success: false,
      message: "Failed to update assignee's demand.",
      error: err.message,
    });
  }
};
