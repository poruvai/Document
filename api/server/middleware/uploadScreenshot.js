import multer from "multer";
import path from "path";
import fs from "fs";
import { createError } from "../helpers/createError.js";

export const uploadScreenshot = (req, res, next) => {
  const uploadPath = path.join(process.cwd(), "uploads", "screenshots");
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
      cb(null, `screenshot-${uniqueSuffix}${ext}`);
    },
  });

  const screenshotUpload = multer({
    storage,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif|bmp|webp/;
      const extname = allowedTypes.test(
        path.extname(file.originalname).toLowerCase()
      );
      const mimetype = allowedTypes.test(file.mimetype);

      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(createError(400, "Only image files are allowed."), false);
      }
    },
  });

  screenshotUpload.single("screenshot")(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(createError(400, "File size must be less than 5MB."));
        }
        return next(createError(400, err.message));
      }
      return next(createError(400, err.message));
    }
    // File is optional, so don't error if no file uploaded
    next();
  });
};
