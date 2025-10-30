import express from "express";
import {
  getApprovedRequirements,
  getUsersForReassign,
  updateRequirement,
} from "../controllers/approved.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All approved routes are protected
router.use(authenticateToken);

// ========== Approved Routes ==========
// GET /api/approved/requirements - Get approved requirements for user
router.get("/requirements", getApprovedRequirements);

// GET /api/approved/users - Get users for re-assign dropdown
router.get("/users", getUsersForReassign);

// POST /api/approved/update - Update requirement (re-assign)
router.post("/update", updateRequirement);

// Export the router
export default router;
