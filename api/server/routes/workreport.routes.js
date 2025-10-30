import express from "express";
import { getWorkReport } from "../controllers/workreport.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All work report routes are protected
router.use(authenticateToken);

// Route to get work report
router.get("/", getWorkReport);

// Export the router
export default router;
