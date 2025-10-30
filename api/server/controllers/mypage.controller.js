import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery } from "../../config/db.js";

// Get user profile details
// exec [dbo].[sp_SelectUser] @user, '2'
export const getUserProfile = async (req, res, next) => {
  try {
    const { user } = req.query;

    if (!user) {
      return next(createError(400, "User parameter is required"));
    }

    const query = `exec [dbo].[sp_SelectUser] '${user}', '2'`;
    console.log("Executing query:", query);

    const result = await executeQuery(query);
    const data = result.recordset || result || [];

    if (data.length === 0) {
      return next(createError(404, "User not found"));
    }

    APISuccess(res, "User profile retrieved successfully", data[0]);
  } catch (err) {
    console.error("Error fetching user profile:", err);
    next(err);
  }
};

// Get assigned reports (left side - A)
// exec [dbo].[RequireDetailsN_Sp] @Name, 'A', 1
export const getAssignedReports = async (req, res, next) => {
  try {
    const { user } = req.query;

    if (!user) {
      return next(createError(400, "User parameter is required"));
    }

    const query = `exec [dbo].[RequireDetails_Sp] '${user}', 'C', 1`;
    console.log("Executing query:", query);

    const result = await executeQuery(query);
    const data = result.recordset || result || [];

    APISuccess(res, "Assigned reports retrieved successfully", data);
  } catch (err) {
    console.error("Error fetching assigned reports:", err);
    next(err);
  }
};

// Get created reports (right side - C)
// exec [dbo].[RequireDetails_Sp] @Name, 'C', 1
export const getCreatedReports = async (req, res, next) => {
  try {
    const { user } = req.query;

    if (!user) {
      return next(createError(400, "User parameter is required"));
    }

    const query = `exec [dbo].[RequireDetailsN_Sp] '${user}', 'C', 1`;
    console.log("Executing query:", query);

    const result = await executeQuery(query);
    const data = result.recordset || result || [];

    APISuccess(res, "Created reports retrieved successfully", data);
  } catch (err) {
    console.error("Error fetching created reports:", err);
    next(err);
  }
};

// Get all users with images for display
// exec [dbo].[sp_SelectUser] '0', 2
export const getAllUsersWithImages = async (req, res, next) => {
  try {
    const query = `exec [dbo].[sp_SelectUser] '0', 2`;
    console.log("Executing query:", query);

    const result = await executeQuery(query);
    const data = result.recordset || result || [];

    APISuccess(res, "Users with images retrieved successfully", data);
  } catch (err) {
    console.error("Error fetching users with images:", err);
    next(err);
  }
};
