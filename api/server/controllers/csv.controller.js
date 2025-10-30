import express from "express";
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeProcedure, sql } from "../../config/db.js";

export const uploadCsv = async (req, res, next) => {
	const body = req.body;
	// file
	const file = req.file;
	const filePath = file.path;
	const fileName = file.filename;

	console.log("File uploaded:", fileName, filePath);

	const procedureName = "LasFileUpload_Sp";
	const inputParams = [
		{
			name: "FilePath",
			type: sql.VarChar,
			value: filePath,
		},
	];

	try {
		const result = await executeProcedure(procedureName, inputParams);
		if (parseInt(result.status) >= 400)
			return next(createError(parseInt(result.status), result.message));

		// Set headers
		res.setHeader(
			"Content-Disposition",
			`attachment; filename="${fileName}.txt"`
		);
		res.setHeader("Content-Type", "text/plain");
		// Stream the data
		result?.data?.forEach((entry) => {
			res.write(entry[""] + "\n");
		});

		// send as buffer
		res.end();
	} catch (err) {
		next(err);
	}
};

// for testing purposes
export const queryExample = async (req, res, next) => {
	const query = "SELECT * FROM Users WHERE id = @id";
	const params = [{ name: "id", type: sql.Int, value: req.params.id }];

	try {
		const result = await executeQuery(query, params);
		if (result.length === 0) {
			return next(createError(404, "User not found"));
		}
		APISuccess(res, "User retrieved successfully", result[0]);
	} catch (err) {
		next(err);
	}
};
