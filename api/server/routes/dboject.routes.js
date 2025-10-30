import express from "express";
import {
  getObjectTypes,
  getTablesByType,
  getObjectDetails,
} from "../controllers/dboject.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All database object routes are protected
router.use(authenticateToken);

// GET /api/dboject/types
router.get("/types", getObjectTypes);

// GET /api/dboject/tables?slno=value
router.get("/tables", getTablesByType);

// GET /api/dboject/details?table=value
router.get("/details", getObjectDetails);

export default router;
