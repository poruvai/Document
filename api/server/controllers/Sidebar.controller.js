import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, sql } from "../../config/db.js";

// Get report menu items from database
export const getReportMenu = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        Mnu_Caption,
        Mnu_URL
      FROM [Menu_Report_tbl]
      WHERE Mnu_Active = 1
      ORDER BY Mnu_Order ASC, Mnu_Caption ASC
    `;

    const result = await executeQuery(query);

    // Transform the data to a more frontend-friendly format
    const menuItems = result.map((record) => ({
      caption: record.Mnu_Caption,
      url: record.Mnu_URL,
    }));

    console.log(
      `✓ Successfully fetched ${menuItems.length} menu items from database`
    );

    APISuccess(res, "Menu items fetched successfully", { menuItems });
  } catch (err) {
    console.error("Error fetching report menu items:", err.message);
    next(createError(500, "Failed to fetch report menu items from database"));
  }
};
