import express from "express";
import {
  getRequirements,
  getAssignedToUsers,
  assignRequirement,
  updateAssigneeDemand,
} from "../controllers/assignee.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All assignee routes are protected
router.use(authenticateToken);

// GET endpoint to fetch requirements using Requirement_Sp
router.get("/requirements", getRequirements);

// GET endpoint to fetch users for AssignedTo dropdown using sp_SelectUser
router.get("/users", getAssignedToUsers);

// POST endpoint to assign requirement using Requirement_Sp
router.post("/assign", assignRequirement);

// POST endpoint to update assignee's demand using AssineeRequirementUpdate_Sp
router.post("/update-demand", updateAssigneeDemand);

export default router;
