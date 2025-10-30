import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import {
  executeProcedure,
  executeQuery,
  executeBatch,
  sql,
} from "../../config/db.js";

// Search documents using SearchProcedure_Sp
export const searchDocuments = async (req, res, next) => {
  const { searchText } = req.query;

  console.log("searchDocuments called with:", { searchText });

  if (!searchText) {
    return next(createError(400, "Search text is required"));
  }

  const procedureName = "SearchProcedure_Sp";

  try {
    console.log("Executing procedure:", procedureName, "without parameters");
    const result = await executeProcedure(procedureName, [], []);

    if (parseInt(result.status) >= 400)
      return next(createError(parseInt(result.status), result.message));

    APISuccess(res, "Documents retrieved successfully", result.data);
  } catch (err) {
    console.error("Error in searchDocuments:", err);
    next(err);
  }
};

// Fetch documents using fetchProcedure_Sp
export const fetchDocuments = async (req, res, next) => {
  const { user } = req.query;

  console.log("fetchDocuments called with:", { user });

  if (!user) {
    return next(createError(400, "User is required"));
  }

  const procedureName = "fetchProcedure_Sp";
  const inputParams = [
    {
      name: "user",
      type: sql.VarChar,
      value: user,
    },
  ];

  try {
    console.log(
      "Executing procedure:",
      procedureName,
      "with params:",
      inputParams
    );
    const result = await executeProcedure(procedureName, inputParams, []);

    if (parseInt(result.status) >= 400)
      return next(createError(parseInt(result.status), result.message));

    APISuccess(res, "Documents fetched successfully", result.data);
  } catch (err) {
    console.error("Error in fetchDocuments:", err);
    next(err);
  }
};

// Insert/Update document using InsertUpdateDocument_Sp
export const insertUpdateDocument = async (req, res, next) => {
  const { keyword, documentDetails, user } = req.body;

  console.log("insertUpdateDocument called with:", {
    keyword,
    documentDetails,
    user,
  });

  if (!keyword || !documentDetails || !user) {
    return next(
      createError(400, "Keyword, document details, and user are required")
    );
  }

  // Escape single quotes in strings for SQL
  const escapedKeyword = keyword.replace(/'/g, "''");
  const escapedDetails = documentDetails.replace(/'/g, "''");
  const escapedUser = user.replace(/'/g, "''");

  // Use raw SQL EXEC to avoid parameter name mismatch
  const execQuery = `EXEC InsertUpdateDocument_Sp 0, '${escapedKeyword}', '${escapedDetails}', '${escapedUser}', 'Y'`;

  try {
    console.log("Executing query:", execQuery);
    const result = await executeQuery(execQuery);

    console.log("Insert result:", result);

    APISuccess(res, "Successfully saved", result);
  } catch (err) {
    console.error("Error in insertUpdateDocument:", err);
    next(err);
  }
};

// Get keywords using Keyword_sp
export const getKeywords = async (req, res, next) => {
  const { type, keyword } = req.query;

  console.log("getKeywords called with type:", type, "keyword:", keyword);

  if (!type) {
    return next(createError(400, "Type is required"));
  }

  // Build query with positional parameters
  let execQuery;
  if (keyword) {
    // For type 2 with keyword: EXEC Keyword_sp '2', 'typed_keyword'
    // Escape single quotes in keyword string for SQL
    const escapedKeyword = keyword.replace(/'/g, "''");
    execQuery = `EXEC Keyword_sp '${type}', '${escapedKeyword}'`;
  } else {
    // For type 1: EXEC Keyword_sp '1', '' (empty keyword parameter)
    execQuery = `EXEC Keyword_sp '${type}', ''`;
  }

  try {
    console.log("Executing query:", execQuery);

    // Use batch execution to avoid sp_executesql wrapping
    const result = await executeBatch(execQuery);

    console.log("Keywords result:", result);

    APISuccess(res, "Keywords retrieved successfully", result);
  } catch (err) {
    console.error("Error in getKeywords:", err);
    next(err);
  }
};
