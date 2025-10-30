import express from "express";
import { getReportMenu } from "../controllers/Sidebar.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All sidebar/reports routes are protected
router.use(authenticateToken);

// Route to handle report menu fetch
router.get("/menu", getReportMenu);

// Export the router
export default router;
