import express from "express";
import { getUsageStats } from "../controllers/usageController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { getDailyUsage } from "../controllers/usageController.js";
import { getUsageChart } from "../controllers/usageController.js";
import { getAdvancedAnalytics } from "../controllers/usageController.js";


const router = express.Router();

router.get("/stats", authMiddleware, getUsageStats);
router.get("/daily", authMiddleware, getDailyUsage);
router.get("/chart", authMiddleware, getUsageChart);

router.get("/analytics", authMiddleware, getAdvancedAnalytics);


export default router;