import express from "express";
import csvRoutes from "./csv.routes.js";
import userRoutes from "./user.routes.js";
import sidebarRoutes from "./sidebar.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import requirementRoutes from "./requirement.routes.js";
import profileRoutes from "./profile.routes.js";
import assigneeRoutes from "./assignee.routes.js";
import pendingRoutes from "./pending.routes.js";
import dbojectRoutes from "./dboject.routes.js";
import mypageRoutes from "./mypage.routes.js";
import objectupdateRoutes from "./objectupdate.routes.js";
import requpdateRoutes from "./requpdate.routes.js";
import approvedRoutes from "./approved.routes.js";
import workreportRoutes from "./workreport.routes.js";
import compRoutes from "./comp.routes.js";
import documentsRoutes from "./documents.routes.js";

const router = express.Router();

// Define the base route for CSV operations
router.use("/csv", csvRoutes);

// Define the base route for User operations (login, etc.)
router.use("/user", userRoutes);

// Define the base route for Reports/Sidebar operations
router.use("/reports", sidebarRoutes);

// Define the base route for Dashboard operations
router.use("/dashboard", dashboardRoutes);

// Define the base route for Requirement operations
router.use("/requirements", requirementRoutes);

// Define the base route for Profile operations
router.use("/profile", profileRoutes);

// Define the base route for Assignee operations
router.use("/assignee", assigneeRoutes);

// Define the base route for Pending operations
router.use("/pending", pendingRoutes);

// Define the base route for DB Object operations
router.use("/dboject", dbojectRoutes);

// Define the base route for MyPage operations
router.use("/mypage", mypageRoutes);

// Define the base route for Object Update operations
router.use("/objectupdate", objectupdateRoutes);

// Define the base route for Requirement Update operations
router.use("/requpdate", requpdateRoutes);

// Define the base route for Approved operations
router.use("/approved", approvedRoutes);

// Define the base route for Work Report operations
router.use("/workreport", workreportRoutes);

// Define the base route for Company operations
router.use("/comp", compRoutes);

// Define the base route for Documents operations
router.use("/documents", documentsRoutes);

export default router;
