import express from "express";
import {
  getBranches,
  saveRequirement,
  getUnassignedRequirements,
  getUsersForAssignment,
  assignRequirement,
  getRequirementsForTester,
  updateRequirement,
  getRequirementReport,
  getMaxNumber,
} from "../controllers/reqinsert.controller.js";
import { uploadScreenshot } from "../middleware/uploadScreenshot.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All requirement routes are protected
router.use(authenticateToken);

// ========== Branches Routes ==========
// GET /api/requirements/branches - Get list of branches
router.get("/branches", getBranches);

// GET /api/requirements/maxnumber - Get max number for a branch
router.get("/maxnumber", getMaxNumber);

// ========== Requirement Management Routes ==========
// POST /api/requirements - Save new requirement (with optional screenshot upload)
router.post("/", uploadScreenshot, saveRequirement);

// GET /api/requirements/unassigned - Get unassigned requirements (with pagination)
router.get("/unassigned", getUnassignedRequirements);

// GET /api/requirements/users-assignedto - Get users for assignment dropdown
router.get("/users-assignedto", getUsersForAssignment);

// POST /api/requirements/assign - Assign requirement to user
router.post("/assign", assignRequirement);

// GET /api/requirements/tester - Get requirements for specific tester (Status <> 'C')
router.get("/tester", getRequirementsForTester);

// POST /api/requirements/update - Update requirement (DevelopmentStatus, Status, Remarks)
router.post("/update", updateRequirement);

// POST /api/requirements/report - Get requirement report (with pagination and filters)
router.post("/report", getRequirementReport);

// Export the router
export default router;
