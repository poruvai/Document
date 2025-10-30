import { sql, executeQuery } from "../../config/db.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { createError } from "../helpers/createError.js";

/**
 * Get user profile data (Image, Emp_Name)
 */
export const getProfile = async (req, res, next) => {
  try {
    const { username } = req.query;

    if (!username) {
      return next(createError(400, "Username is required"));
    }

    console.log("Fetching profile for username:", username);

    const query = `
      SELECT Image, Emp_Name, Name
      FROM UserMaster_M_Tbl
      WHERE Name = @Name
    `;

    const params = [{ name: "Name", type: sql.NVarChar, value: username }];

    const result = await executeQuery(query, params);

    console.log("Profile query result:", {
      count: result?.length || 0,
      hasImage: result?.[0]?.Image ? "Yes" : "No",
    });

    if (!result || result.length === 0) {
      return next(createError(404, "Profile not found"));
    }

    return APISuccess(res, "Profile data fetched successfully", result, 200);
  } catch (error) {
    console.error("Error fetching profile:", error);
    return next(createError(500, "Failed to fetch profile data"));
  }
};
