import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, sql } from "../../config/db.js";

// GET /api/dboject/types - Get DB Object Types
export const getObjectTypes = async (req, res, next) => {
  console.log("GET /api/dboject/types - Start");

  try {
    const query = `SELECT Slno, ObjectTpe FROM DB_Object_Tbl`;

    console.log("Executing query:", query);

    const rows = await executeQuery(query);

    console.log("Object types fetched successfully");
    console.log("Rows found:", rows?.length || 0);

    res.json({
      success: true,
      data: rows || [],
      count: rows?.length || 0,
    });
  } catch (err) {
    console.error("Error in getObjectTypes:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({
      success: false,
      message: "Failed to fetch object types.",
      error: err.message,
    });
  }
};

// GET /api/dboject/tables?slno=value - Get Tables by Object Type
export const getTablesByType = async (req, res, next) => {
  console.log("GET /api/dboject/tables - Start");

  try {
    const { slno } = req.query;

    if (!slno) {
      return res.status(400).json({
        success: false,
        message: "Slno is required.",
      });
    }

    console.log("Fetching tables for Slno:", slno);

    const query = `
      SELECT Data_Table.TableName
      FROM Data_Table 
      INNER JOIN DB_Object_Tbl ON Data_Table.Type = DB_Object_Tbl.Slno
      WHERE DB_Object_Tbl.Slno = @Slno
    `;
    const params = [{ name: "Slno", type: sql.Int, value: parseInt(slno) }];

    console.log("Executing query:", query, "with params:", params);

    const rows = await executeQuery(query, params);

    console.log("Tables fetched successfully");
    console.log("Rows found:", rows?.length || 0);

    res.json({
      success: true,
      data: rows || [],
      count: rows?.length || 0,
    });
  } catch (err) {
    console.error("Error in getTablesByType:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({
      success: false,
      message: "Failed to fetch tables.",
      error: err.message,
    });
  }
};

// GET /api/dboject/details?table=value - Get Object Details
export const getObjectDetails = async (req, res, next) => {
  console.log("GET /api/dboject/details - Start");

  try {
    const { table } = req.query;

    if (!table) {
      return res.status(400).json({
        success: false,
        message: "Table name is required.",
      });
    }

    console.log("Fetching object details for table:", table);

    const query = `EXEC ObjectDetails_Sp @Tbl`;
    const params = [{ name: "Tbl", type: sql.VarChar(255), value: table }];

    console.log("Executing query:", query, "with params:", params);

    const rows = await executeQuery(query, params);

    console.log("Object details fetched successfully");
    console.log("Rows found:", rows?.length || 0);

    res.json({
      success: true,
      data: rows || [],
      count: rows?.length || 0,
    });
  } catch (err) {
    console.error("Error in getObjectDetails:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({
      success: false,
      message: "Failed to fetch object details.",
      error: err.message,
    });
  }
};
