import express from "express";
import { updateObjectName } from "../controllers/objectupdate.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All object update routes are protected
router.use(authenticateToken);

// POST /api/objectupdate/update
router.post("/update", updateObjectName);

export default router;
