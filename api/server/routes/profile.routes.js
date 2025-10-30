import express from "express";
import { getProfile } from "../controllers/profile.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/profile?username=xxx (Protected)
router.get("/", authenticateToken, getProfile);

export default router;
