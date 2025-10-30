import express from "express";
import {
  getUserProfile,
  getAssignedReports,
  getCreatedReports,
  getAllUsersWithImages,
} from "../controllers/mypage.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All mypage routes are protected
router.use(authenticateToken);

// GET /api/mypage/profile?user=username
router.get("/profile", getUserProfile);

// GET /api/mypage/assigned?user=username
router.get("/assigned", getAssignedReports);

// GET /api/mypage/created?user=username
router.get("/created", getCreatedReports);

// GET /api/mypage/users-with-images
router.get("/users-with-images", getAllUsersWithImages);

export default router;
