import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, sql } from "../../config/db.js";

// POST /api/objectupdate/update - Update Object Name
export const updateObjectName = async (req, res, next) => {
  console.log("POST /api/objectupdate/update - Start");

  try {
    const { slno, description } = req.body;

    // Validate required fields
    if (!slno) {
      return res.status(400).json({
        success: false,
        message: "Slno is required.",
      });
    }

    if (!description) {
      return res.status(400).json({
        success: false,
        message: "Description is required.",
      });
    }

    console.log(
      "Updating object with Slno:",
      slno,
      "Description:",
      description
    );

    // Execute stored procedure using executeQuery
    const query = "EXEC UpdateObjectName_Sp @slno, @description";
    const params = [
      {
        name: "slno",
        type: sql.Int,
        value: parseInt(slno),
      },
      {
        name: "description",
        type: sql.NVarChar,
        value: description,
      },
    ];

    console.log("Executing query:", query);
    console.log("Parameters:", params);

    const result = await executeQuery(query, params);

    console.log("Query executed successfully");
    console.log("Result:", result);

    APISuccess(res, "Object updated successfully", result);
  } catch (err) {
    console.error("Error in updateObjectName:", err);
    console.error("Error stack:", err.stack);
    next(err);
  }
};
