import express from "express";
import {
  getUsers,
  getUserDetails,
  getUserChats,
  getUserReports,
} from "../controllers/dashboard.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All dashboard routes are protected
router.use(authenticateToken);

// GET /api/dashboard/chats - WhatsApp style chat list
router.get("/chats", getUserChats);

// GET /api/dashboard/users?username=xxx (legacy)
router.get("/users", getUsers);

// GET /api/dashboard/user-details?userId=xxx
router.get("/user-details", getUserDetails);

// GET /api/dashboard/user-reports?userId=xxx
router.get("/user-reports", getUserReports);

export default router;
