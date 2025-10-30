import multer from "multer";
import path from "path";
import fs from "fs";
import { createError } from "../helpers/createError.js";
import { fileURLToPath } from "url";

export const uploadCsvFile = (req, res, next) => {
	const uploadPath = path.join(process.cwd(), "uploads", "csv");
	const storage = multer.diskStorage({
		destination: (req, file, cb) => {
			if (!fs.existsSync(uploadPath)) {
				fs.mkdirSync(uploadPath, { recursive: true }, (err) => {
					if (err) {
						return cb(createError(500, "Failed to create upload directory."));
					}
				});
			}
			cb(null, uploadPath);
		},
		filename: (req, file, cb) => {
			const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
			const ext = path.extname(file.originalname);
			cb(null, `${uniqueSuffix}${ext}`);
		},
	});

	const csvUpload = multer({
		storage,
		fileFilter: (req, file, cb) => {
			const ext = path.extname(file.originalname);
			if (ext !== ".csv") {
				return cb(createError(400, "Only CSV files are allowed."), false);
			}
			cb(null, true);
		},
	});

	csvUpload.single("file")(req, res, (err) => {
		if (err) {
			return next(createError(400, err.message));
		}
		if (!req.file) {
			return next(createError(400, "No file uploaded."));
		}
		next();
	});
};
