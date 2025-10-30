import { executeQuery } from "../../config/db.js";

// Get users chat list using sp_SelectUser with parameters '1' and '3'
// Optimized for large datasets
export const getUserChats = async (req, res) => {
  try {
    // Support pagination parameters
    const limit = req.query.limit ? parseInt(req.query.limit) : null;
    const offset = req.query.offset ? parseInt(req.query.offset) : 0;
    const search = req.query.search || "";

    const query = `exec [dbo].[sp_SelectUser] '1', '3'`;

    console.log("Executing query:", query);

    const result = await executeQuery(query);

    // Get the data - executeQuery returns result.recordset directly
    let data = result.recordset || result || [];

    console.log("Total records from DB:", data.length);

    // Log first record to see actual column names
    if (data.length > 0) {
      console.log("First record columns:", Object.keys(data[0]));
      console.log("First record sample:", data[0]);
    }

    // Apply search filter if provided
    if (search) {
      const searchLower = search.toLowerCase();
      data = data.filter(
        (user) =>
          (user.Name && user.Name.toLowerCase().includes(searchLower)) ||
          (user.UserId && user.UserId.toString().includes(search))
      );
      console.log("After search filter:", data.length);
    }

    // Apply pagination if requested
    const totalCount = data.length;
    if (limit) {
      data = data.slice(offset, offset + limit);
      console.log(
        `Pagination: offset=${offset}, limit=${limit}, sending=${data.length}`
      );
    }

    res.json({
      success: true,
      data: data,
      count: data.length,
      totalCount: totalCount,
    });
  } catch (error) {
    console.error("Error fetching user chats:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user chats",
      error: error.message,
    });
  }
};

export const getUsers = async (req, res) => {
  // Keep old function for backward compatibility
  try {
    const query = `exec [dbo].[sp_SelectUser] '1', '3'`;
    const result = await executeQuery(query);

    res.json({
      success: true,
      data: { users: result.recordset || [] },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};

export const getUserDetails = async (req, res) => {
  try {
    // Expect `name` query param (Name from grid)
    const { name } = req.query;

    console.log("getUserDetails called with name:", name);

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "name (User Name) is required",
      });
    }

    // Execute: exec [dbo].[sp_SelectUser] 'Name', '2'
    const query = `exec [dbo].[sp_SelectUser] '${name}', '2'`;
    console.log("Executing query:", query);

    const result = await executeQuery(query);
    const data = result.recordset || result || [];

    if (data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: data[0], // Return first record
    });
  } catch (error) {
    console.error("Error fetching user details:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user details",
      error: error.message,
    });
  }
};

// Get user reports for Facebook and Instagram
export const getUserReports = async (req, res) => {
  try {
    // Expect `name` query param (Name from grid)
    const { name } = req.query;

    console.log("getUserReports called with name:", name);

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "name (User Name) is required",
      });
    }

    // Execute: exec [dbo].[RequireDetails_Sp] 'Name', 'C', 1
    const query = `exec [dbo].[RequireDetails_Sp] '${name}', 'C', 1`;
    console.log("Executing query:", query);

    const result = await executeQuery(query);
    const data = result.recordset || result || [];

    res.json({
      success: true,
      data: data,
    });
  } catch (error) {
    console.error("Error fetching user reports:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user reports",
      error: error.message,
    });
  }
};
