import express from "express";
import {
  getCompanyNames,
  getPendingWorkReport,
  getCompletedWorkReport,
} from "../controllers/comp.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All company routes are protected
router.use(authenticateToken);

// Route to get company names for autocomplete
router.get("/companies", getCompanyNames);

// Route to get pending work report
router.get("/pending", getPendingWorkReport);

// Route to get completed work report
router.get("/completed", getCompletedWorkReport);

// Export the router
export default router;
