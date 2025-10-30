import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, sql } from "../../config/db.js";

// GET pending requirements: exec [dbo].[RequireDetails_Sp] @user,'C',1
export const getPendingRequirements = async (req, res, next) => {
  console.log("GET /api/pending/requirements - Start");

  try {
    const { username } = req.query;

    if (!username) {
      return res.status(400).json({
        success: false,
        message: "Username is required.",
      });
    }

    console.log("Fetching pending requirements for user:", username);

    // Execute stored procedure: exec [dbo].[RequireDetails_Sp] @user,'C',1
    const query = `EXEC RequireDetails_Sp @user, @Status, @Flag`;
    const params = [
      { name: "user", type: sql.VarChar(50), value: username },
      { name: "Status", type: sql.VarChar(10), value: "C" },
      { name: "Flag", type: sql.Int, value: 1 },
    ];

    console.log("Executing query:", query, "with params:", params);

    const rows = await executeQuery(query, params);

    console.log("Pending requirements fetched successfully");
    console.log("Rows found:", rows?.length || 0);

    // Return data directly without wrapping
    res.json({
      success: true,
      data: rows || [],
      count: rows?.length || 0,
    });
  } catch (err) {
    console.error("Error in getPendingRequirements:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({
      success: false,
      message: "Failed to fetch pending requirements.",
      error: err.message,
    });
  }
};
