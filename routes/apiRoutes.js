import express from "express";
import { createApiKey, getApiKeys } from "../controllers/apiController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { getUsageStats } from "../controllers/usageController.js";

const router = express.Router();

router.post("/", authMiddleware, createApiKey);
router.get("/", authMiddleware, getApiKeys);
router.get("/stats", authMiddleware, getUsageStats);

export default router;