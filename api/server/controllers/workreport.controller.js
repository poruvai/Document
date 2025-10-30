import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeProcedure, sql } from "../../config/db.js";

export const getWorkReport = async (req, res, next) => {
  const { user, fromDate, toDate } = req.query;

  console.log("WorkReport API called with:", { user, fromDate, toDate });

  // Validate required parameters
  if (!user || !fromDate || !toDate) {
    console.error("Missing parameters:", { user, fromDate, toDate });
    return next(createError(400, "User, fromDate, and toDate are required"));
  }

  const procedureName = "WorkReport_Sp";
  const inputParams = [
    {
      name: "AssignedTo",
      type: sql.VarChar,
      value: user,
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
  ];

  try {
    console.log(
      "Executing procedure:",
      procedureName,
      "with params:",
      inputParams
    );
    const result = await executeProcedure(procedureName, inputParams, []);
    console.log("Procedure result:", result);

    if (parseInt(result.status) >= 400)
      return next(createError(parseInt(result.status), result.message));

    APISuccess(res, "Work report retrieved successfully", result.data);
  } catch (err) {
    console.error("Error in getWorkReport:", err);
    next(err);
  }
};
