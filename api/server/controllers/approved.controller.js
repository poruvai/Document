import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, sql } from "../../config/db.js";

// ========== Get Approved Requirements ==========
export const getApprovedRequirements = async (req, res, next) => {
  console.log("GET /api/approved/requirements - Start");

  try {
    const { user } = req.query;

    // Validate required fields
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User is required.",
      });
    }

    console.log("Fetching approved requirements for user:", user);

    // Execute stored procedure
    const query = "EXEC [dbo].[RequireDetailsC_Sp] @user, 1, 1";
    const params = [
      {
        name: "user",
        type: sql.NVarChar,
        value: user,
      },
    ];

    console.log("Executing query:", query);
    console.log("Parameters:", params);

    const result = await executeQuery(query, params);

    console.log("Query executed successfully");
    console.log("Result count:", result ? result.length : 0);

    APISuccess(
      res,
      "Approved requirements retrieved successfully",
      result || []
    );
  } catch (err) {
    console.error("Error in getApprovedRequirements:", err);
    console.error("Error stack:", err.stack);

    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

// ========== Get Users for Re-assign Dropdown ==========
export const getUsersForReassign = async (req, res, next) => {
  console.log("GET /api/approved/users - Start");

  try {
    console.log("Fetching users for reassignment");

    // Execute stored procedure
    const query = "EXEC [dbo].[sp_SelectUser] 1, '1'";

    console.log("Executing query:", query);

    const result = await executeQuery(query, []);

    console.log("Query executed successfully");
    console.log("Result count:", result ? result.length : 0);

    APISuccess(res, "Users retrieved successfully", result || []);
  } catch (err) {
    console.error("Error in getUsersForReassign:", err);
    console.error("Error stack:", err.stack);

    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

// ========== Update Requirement ==========
export const updateRequirement = async (req, res, next) => {
  console.log("POST /api/approved/update - Start");

  try {
    const { user, refNo } = req.body;

    // Validate required fields
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User is required.",
      });
    }

    if (!refNo) {
      return res.status(400).json({
        success: false,
        message: "RefNo is required.",
      });
    }

    console.log("Updating requirement:", {
      user,
      refNo,
    });

    // Execute stored procedure
    // exec [dbo].[RequireDetailsC_Sp] @user, @Re_assign, @update, 1
    // Using empty string for Re_assign since it's no longer used
    const query =
      "EXEC [dbo].[RequireDetailsC_Sp] @user, @Re_assign, @update, 1";
    const params = [
      {
        name: "user",
        type: sql.NVarChar,
        value: user,
      },
      {
        name: "Re_assign",
        type: sql.NVarChar,
        value: "", // Empty string since Re-assign is not used
      },
      {
        name: "update",
        type: sql.NVarChar,
        value: refNo,
      },
    ];

    console.log("Executing query:", query);
    console.log("Parameters:", params);

    const result = await executeQuery(query, params);

    console.log("Query executed successfully");
    console.log("Result:", result);

    APISuccess(res, "Requirement updated successfully", result || []);
  } catch (err) {
    console.error("Error in updateRequirement:", err);
    console.error("Error stack:", err.stack);

    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};
