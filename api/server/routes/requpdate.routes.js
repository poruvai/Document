import express from "express";
import {
  updateRequirement,
  updateRequirementApproval,
} from "../controllers/requpdate.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All requirement update routes are protected
router.use(authenticateToken);

// ========== Update Requirement Routes ==========
// POST /api/requpdate/update - Update requirement
router.post("/update", updateRequirement);

// POST /api/requpdate/approval - Update requirement with approval status
router.post("/approval", updateRequirementApproval);

// Export the router
export default router;
