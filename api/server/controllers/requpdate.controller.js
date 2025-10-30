import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, executeBatch, sql } from "../../config/db.js";

// ========== Update Requirement with Approval Status ==========
export const updateRequirementApproval = async (req, res, next) => {
  console.log("POST /api/requpdate/approval - Start");

  try {
    const { refNo, approved, finalStatus } = req.body;

    // Validate required fields
    if (!refNo) {
      return res.status(400).json({
        success: false,
        message: "RefNo is required.",
      });
    }

    if (!approved) {
      return res.status(400).json({
        success: false,
        message: "Approved status is required.",
      });
    }

    console.log("Updating requirement approval:", {
      refNo,
      approved,
      finalStatus,
    });

    // Execute stored procedure using executeBatch
    // Exec UpdateRecure_Sp @RefNo, @Approved, @FinalStatus
    const escapedFinalStatus = (finalStatus || "").replace(/'/g, "''");
    const query = `EXEC UpdateRecure_Sp ${refNo}, '${approved}', '${escapedFinalStatus}'`;

    console.log("Executing query:", query);

    try {
      const result = await executeBatch(query);

      console.log("Query executed successfully");
      console.log("Result:", result);

      // Return success with result data
      APISuccess(res, "Requirement updated successfully", result || []);
    } catch (queryError) {
      console.error("Query execution error:", queryError);

      // Handle SQL errors properly
      const errorMessage = queryError.message || String(queryError);
      return res.status(500).json({
        success: false,
        message: errorMessage,
      });
    }
  } catch (err) {
    console.error("Error in updateRequirementApproval:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

// ========== Update Requirement ==========
export const updateRequirement = async (req, res, next) => {
  console.log("POST /api/requpdate/update - Start");

  try {
    const { refNo, status, developmentStatus, remarks } = req.body;

    // Validate required fields
    if (!refNo) {
      return res.status(400).json({
        success: false,
        message: "RefNo is required.",
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required.",
      });
    }

    console.log("Updating requirement:", {
      refNo,
      status,
      developmentStatus,
      remarks,
    });

    // Execute stored procedure using executeQuery
    // Exec RequirementUpdate_Sp @RefNo,1,1,@Status,@DevDt,@Rmk,1
    const query =
      "EXEC RequirementUpdate_Sp @RefNo, 1, 1, @Status, @DevDt, @Rmk, 1";
    const params = [
      {
        name: "RefNo",
        type: sql.Int,
        value: refNo,
      },
      {
        name: "Status",
        type: sql.NVarChar,
        value: status,
      },
      {
        name: "DevDt",
        type: sql.NVarChar,
        value: developmentStatus || "",
      },
      {
        name: "Rmk",
        type: sql.NVarChar,
        value: remarks || "",
      },
    ];

    console.log("Executing query:", query);
    console.log("Parameters:", params);

    try {
      const result = await executeQuery(query, params);

      console.log("Query executed successfully");
      console.log("Result:", result);

      // Return success with result data
      APISuccess(res, "Requirement updated successfully", result || []);
    } catch (queryError) {
      console.error("Query execution error:", queryError);

      // Handle SQL errors properly
      const errorMessage = queryError.message || String(queryError);
      return res.status(500).json({
        success: false,
        message: errorMessage,
      });
    }
  } catch (err) {
    console.error("Error in updateRequirement:", err);
    console.error("Error stack:", err.stack);

    // Return proper JSON error
    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};
