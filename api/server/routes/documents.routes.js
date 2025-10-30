import express from "express";
import {
  searchDocuments,
  fetchDocuments,
  insertUpdateDocument,
  getKeywords,
} from "../controllers/documents.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// All document routes are protected
router.use(authenticateToken);

// Route to search documents
router.get("/search", searchDocuments);

// Route to fetch documents
router.get("/fetch", fetchDocuments);

// Route to insert/update document
router.post("/insert", insertUpdateDocument);

// Route to get keywords
router.get("/keywords", getKeywords);

// Export the router
export default router;
