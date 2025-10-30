import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, executeProcedure, sql } from "../../config/db.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../helpers/jwtHelper.js";

// Login user with JWT token generation
export const loginUser = async (req, res, next) => {
  const { username, password } = req.body;

  // Validate input
  if (!username || !password) {
    return next(createError(400, "Username and password are required"));
  }

  // Call stored procedure
  const query = "EXEC sp_LoginUser @Name, @Password";

  const params = [
    {
      name: "Name",
      type: sql.NVarChar(255),
      value: username,
    },
    {
      name: "Password",
      type: sql.NVarChar(255),
      value: password,
    },
  ];

  try {
    const result = await executeQuery(query, params);

    // Check if user found - SP returns user data directly
    if (!result || result.length === 0) {
      return next(createError(401, "Invalid username or password"));
    }

    // Get the first row (user data)
    const userData = result[0];

    // Remove password if it exists
    if (userData.Password) {
      delete userData.Password;
    }

    // Normalize field names for consistency
    const normalizedData = {
      UserId:
        userData.UserId ||
        userData.Userid ||
        userData.userid ||
        userData.UserID ||
        userData.ID ||
        1,
      Name: userData.Name || userData.name,
    };

    // Generate JWT tokens
    const tokenPayload = {
      userId: normalizedData.UserId,
      username: normalizedData.Name,
      role: "user", // Default role, can be fetched from DB if needed
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Send response with tokens
    res.json({
      success: true,
      message: "Login successful",
      data: normalizedData,
      accessToken: accessToken,
      refreshToken: refreshToken,
    });
  } catch (err) {
    console.error("Login error:", err);
    next(err);
  }
};

// Create/Update user using stored procedure
export const createUser = async (req, res, next) => {
  const {
    userName,
    userPassword,
    userType,
    mobile,
    email,
    userAvailabilityStatus,
  } = req.body;

  // Validate input
  if (
    !userName ||
    !userPassword ||
    !userType ||
    !mobile ||
    !email ||
    !userAvailabilityStatus
  ) {
    return next(createError(400, "All fields are required"));
  }

  console.log("Creating user:", userName);

  const procedureName = "InsertUpdateUsers_Sp";
  const inputParams = [
    {
      name: "User",
      type: sql.NVarChar,
      value: userName,
    },
    {
      name: "Pw",
      type: sql.NVarChar,
      value: userPassword,
    },
    {
      name: "UserType",
      type: sql.NVarChar,
      value: userType,
    },
    {
      name: "Mobile",
      type: sql.NVarChar,
      value: mobile,
    },
    {
      name: "Email",
      type: sql.NVarChar,
      value: email,
    },
    {
      name: "Pr",
      type: sql.Int,
      value: 1,
    },
  ];

  try {
    // Call stored procedure with NO output parameters (empty array)
    const result = await executeProcedure(procedureName, inputParams, []);

    console.log("Stored procedure result:", result);

    if (parseInt(result.status) >= 400) {
      return next(createError(parseInt(result.status), result.message));
    }

    return APISuccess(
      res,
      result.message || "User created successfully",
      result.data,
      200
    );
  } catch (err) {
    console.error("Create user error:", err);
    console.error("Error details:", err.message);

    // Return a proper error response
    return next(createError(500, `Database error: ${err.message}`));
  }
};

// Get user profile data
export const getUserProfile = async (req, res, next) => {
  const { username } = req.query;

  if (!username) {
    return next(createError(400, "Username is required"));
  }

  console.log("Fetching profile for:", username);

  const query = `
    SELECT Userid, Name, Password, User_Email, User_Mobile, User_Type, 
           User_Availability_Status, Description, Image, Emp_Name
    FROM UserMaster_M_Tbl
    WHERE Name = @Name
  `;

  const params = [{ name: "Name", type: sql.NVarChar, value: username }];

  try {
    const result = await executeQuery(query, params);

    if (!result || result.length === 0) {
      return next(createError(404, "User not found"));
    }

    // Remove password from response
    if (result[0].Password) {
      delete result[0].Password;
    }

    return APISuccess(res, "User profile fetched successfully", result, 200);
  } catch (err) {
    console.error("Get user profile error:", err);
    return next(createError(500, `Database error: ${err.message}`));
  }
};

// Update user profile using stored procedure
export const updateUserProfile = async (req, res, next) => {
  const { userName, empName, password, mobile, email, description } = req.body;
  const userImage = req.file; // From multer middleware

  // Validate required fields
  if (!userName || !empName || !mobile || !email) {
    return next(
      createError(400, "UserName, EmpName, Mobile, and Email are required")
    );
  }

  console.log("Updating user profile:", userName);

  const procedureName = "User_Update_Sp";
  const inputParams = [
    {
      name: "UserName",
      type: sql.NVarChar,
      value: userName,
    },
    {
      name: "Emp_Name",
      type: sql.NVarChar,
      value: empName,
    },
    {
      name: "Pw",
      type: sql.NVarChar,
      value: password || null, // Pass null if password not provided
    },
    {
      name: "Mobile",
      type: sql.NVarChar,
      value: mobile,
    },
    {
      name: "Email",
      type: sql.NVarChar,
      value: email,
    },
    {
      name: "Description", // Correct spelling to match stored procedure
      type: sql.NVarChar,
      value: description || "",
    },
    {
      name: "UserImage",
      type: sql.VarBinary,
      value: userImage ? userImage.buffer : null, // Image as binary
    },
  ];

  try {
    // Call stored procedure with NO output parameters (empty array)
    const result = await executeProcedure(procedureName, inputParams, []);

    console.log("Stored procedure result:", result);

    if (parseInt(result.status) >= 400) {
      return next(createError(parseInt(result.status), result.message));
    }

    return APISuccess(
      res,
      result.message || "User profile updated successfully",
      result.data,
      200
    );
  } catch (err) {
    console.error("Update user profile error:", err);
    console.error("Error details:", err.message);

    return next(createError(500, `Database error: ${err.message}`));
  }
};

// Get users list for dropdowns: exec [dbo].[sp_SelectUser] 1, '1'
export const getUsersForDropdown = async (req, res, next) => {
  try {
    console.log("Fetching users for dropdown using sp_SelectUser");

    const query = "EXEC [dbo].[sp_SelectUser] 1, '1'";
    const result = await executeQuery(query);

    console.log("sp_SelectUser result:", result?.length || 0, "users");

    if (!result || result.length === 0) {
      return APISuccess(res, "No users found", [], 200);
    }

    return APISuccess(res, "Users fetched successfully", result, 200);
  } catch (err) {
    console.error("Get users for dropdown error:", err);
    return next(createError(500, `Database error: ${err.message}`));
  }
};

// Refresh access token using refresh token
export const refreshAccessToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return next(createError(401, "Refresh token required"));
    }

    // Verify refresh token
    const { verifyRefreshToken } = await import("../helpers/jwtHelper.js");
    const decoded = verifyRefreshToken(refreshToken);

    // Generate new access token
    const tokenPayload = {
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role || "user",
    };

    const newAccessToken = generateAccessToken(tokenPayload);

    res.json({
      success: true,
      message: "Token refreshed successfully",
      accessToken: newAccessToken,
    });
  } catch (error) {
    console.error("Token refresh error:", error.message);
    return next(createError(401, "Invalid or expired refresh token"));
  }
};
