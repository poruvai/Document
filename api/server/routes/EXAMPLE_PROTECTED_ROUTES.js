// ============================================
// EXAMPLE: How to Protect Routes with JWT
// ============================================

import express from "express";
import {
  authenticateToken,
  authorizeRoles,
  optionalAuth,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ============================================
// EXAMPLE 1: Protect a Single Route
// ============================================

// Anyone can access (no authentication)
router.get("/public-data", (req, res) => {
  res.json({
    success: true,
    message: "This is public data",
    data: { info: "Anyone can see this" },
  });
});

// Only authenticated users can access
router.get("/user-data", authenticateToken, (req, res) => {
  // req.user is available: { userId, username, role }
  res.json({
    success: true,
    message: `Hello ${req.user.username}!`,
    data: {
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
    },
  });
});

// ============================================
// EXAMPLE 2: Protect All Routes in File
// ============================================

// Apply middleware to all routes below this line
router.use(authenticateToken);

router.get("/protected-route-1", (req, res) => {
  // All routes below router.use() require authentication
  res.json({ message: "Protected data 1" });
});

router.get("/protected-route-2", (req, res) => {
  res.json({ message: "Protected data 2" });
});

// ============================================
// EXAMPLE 3: Role-Based Authorization
// ============================================

// Only admin users can access
router.delete("/delete-user/:id", authorizeRoles("admin"), (req, res) => {
  const userId = req.params.id;
  // Delete user logic
  res.json({
    success: true,
    message: `User ${userId} deleted by admin ${req.user.username}`,
  });
});

// Admin or manager can access
router.get("/reports", authorizeRoles("admin", "manager"), (req, res) => {
  res.json({
    success: true,
    message: "Sensitive reports",
    data: [],
  });
});

// ============================================
// EXAMPLE 4: Optional Authentication
// ============================================

// Works for both logged-in and guest users
router.get("/content", optionalAuth, (req, res) => {
  if (req.user) {
    // User is logged in
    res.json({
      success: true,
      message: `Welcome back, ${req.user.username}!`,
      premium: true,
    });
  } else {
    // User is not logged in
    res.json({
      success: true,
      message: "Welcome, guest!",
      premium: false,
    });
  }
});

// ============================================
// EXAMPLE 5: Real-World Protected Routes
// ============================================

// Protect Approved Page Routes
router.get("/approved/requirements", authenticateToken, async (req, res) => {
  try {
    // req.user.username available
    const username = req.user.username;

    // Fetch requirements for this user
    const query = "EXEC [dbo].[RequireDetailsC_Sp] @user, '', '', 0";
    const result = await executeQuery(query, [
      { name: "user", type: sql.NVarChar, value: username },
    ]);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Protect Update Requirement
router.post("/requpdate/approval", authenticateToken, async (req, res) => {
  const { refNo, approved, finalStatus } = req.body;

  // req.user available
  console.log(`User ${req.user.username} updating requirement ${refNo}`);

  // Execute stored procedure
  // ... your logic here

  res.json({
    success: true,
    message: "Requirement updated successfully",
  });
});

// ============================================
// EXAMPLE 6: Protect File Upload Routes
// ============================================

import multer from "multer";
const upload = multer({ dest: "uploads/" });

// Only authenticated users can upload
router.post("/upload", authenticateToken, upload.single("file"), (req, res) => {
  const file = req.file;
  const user = req.user;

  console.log(`User ${user.username} uploaded file: ${file.originalname}`);

  res.json({
    success: true,
    message: "File uploaded successfully",
    file: {
      originalName: file.originalname,
      size: file.size,
      uploadedBy: user.username,
    },
  });
});

export default router;
