import express from "express";
import multer from "multer";
import {
  loginUser,
  createUser,
  getUserProfile,
  updateUserProfile,
  getUsersForDropdown,
  refreshAccessToken,
} from "../controllers/user.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Configure multer for memory storage (image as buffer)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
  },
});

// ============================================
// PUBLIC ROUTES (No Authentication Required)
// ============================================

// Route to handle user login
router.post("/login", loginUser);

// Route to refresh access token
router.post("/refresh-token", refreshAccessToken);

// ============================================
// PROTECTED ROUTES (Authentication Required)
// ============================================

// Route to handle user creation (protected)
router.post("/create", authenticateToken, createUser);

// Route to get user profile (protected)
router.get("/profile", authenticateToken, getUserProfile);

// Route to update user profile (with image upload) (protected)
router.post(
  "/update-profile",
  authenticateToken,
  upload.single("userImage"),
  updateUserProfile
);

// Route to get users list for dropdowns using sp_SelectUser (protected)
router.get("/dropdown", authenticateToken, getUsersForDropdown);

// Export the router
export default router;
