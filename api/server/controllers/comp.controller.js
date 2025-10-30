import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, executeProcedure, sql } from "../../config/db.js";

// Get company names for autocomplete
export const getCompanyNames = async (req, res, next) => {
  const procedureName = "CompanyName_Sp";

  try {
    console.log("Executing procedure:", procedureName, "without parameters");
    const result = await executeProcedure(procedureName, [], []);

    if (parseInt(result.status) >= 400)
      return next(createError(parseInt(result.status), result.message));

    APISuccess(res, "Company names retrieved successfully", result.data);
  } catch (err) {
    console.error("Error in getCompanyNames:", err);
    next(err);
  }
};

// Get pending work report
export const getPendingWorkReport = async (req, res, next) => {
  const { company, fromDate, toDate } = req.query;

  console.log("getPendingWorkReport called with:", {
    company,
    fromDate,
    toDate,
  });

  if (!company || !fromDate || !toDate) {
    return next(createError(400, "Company, fromDate, and toDate are required"));
  }

  const procedureName = "WorkReport_Review_Sp";
  const inputParams = [
    {
      name: "Como",
      type: sql.VarChar,
      value: company,
    },
    {
      name: "FromDate",
      type: sql.VarChar,
      value: fromDate,
    },
    {
      name: "ToDate",
      type: sql.VarChar,
      value: toDate,
    },
    {
      name: "Sts",
      type: sql.VarChar,
      value: "1",
    },
  ];

  try {
    // Use positional exec to avoid depending on parameter names in the driver
    const execQuery = `EXEC ${procedureName} '${company.replace(
      /'/g,
      "''"
    )}', '${fromDate}', '${toDate}', '1'`;
    console.log("Executing raw query:", execQuery);
    const rows = await executeQuery(execQuery);
    APISuccess(res, "Pending work report retrieved successfully", rows || []);
  } catch (err) {
    console.error("Error in getPendingWorkReport:", err);
    next(err);
  }
};

// Get completed work report
export const getCompletedWorkReport = async (req, res, next) => {
  const { company, fromDate, toDate } = req.query;

  console.log("getCompletedWorkReport called with:", {
    company,
    fromDate,
    toDate,
  });

  if (!company || !fromDate || !toDate) {
    return next(createError(400, "Company, fromDate, and toDate are required"));
  }

  const procedureName = "WorkReport_Review_Sp";
  const inputParams = [
    {
      name: "Como",
      type: sql.VarChar,
      value: company,
    },
    {
      name: "FromDate",
      type: sql.VarChar,
      value: fromDate,
    },
    {
      name: "ToDate",
      type: sql.VarChar,
      value: toDate,
    },
    {
      name: "Sts",
      type: sql.VarChar,
      value: "A",
    },
  ];

  try {
    // Use positional exec to match SSMS syntax: exec WorkReport_Review_Sp 'comp','from','to','A'
    const execQuery = `EXEC ${procedureName} '${company.replace(
      /'/g,
      "''"
    )}', '${fromDate}', '${toDate}', 'A'`;
    console.log("Executing raw query:", execQuery);
    const rows = await executeQuery(execQuery);
    APISuccess(res, "Completed work report retrieved successfully", rows || []);
  } catch (err) {
    console.error("Error in getCompletedWorkReport:", err);
    next(err);
  }
};
