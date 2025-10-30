import express from "express";
import { uploadCsv } from "../controllers/csv.controller.js";
import { uploadCsvFile } from "../middleware/uploadCsv.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All CSV routes are protected
router.use(authenticateToken);

// Route to handle CSV upload
router.post("/upload", uploadCsvFile, uploadCsv);

// Export the router
export default router;
