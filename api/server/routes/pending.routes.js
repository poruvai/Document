import express from "express";
import { getPendingRequirements } from "../controllers/pending.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All pending routes are protected
router.use(authenticateToken);

// GET /api/pending/requirements?username=value
router.get("/requirements", getPendingRequirements);

export default router;
