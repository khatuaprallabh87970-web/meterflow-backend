import express from "express";
import apiKeyMiddleware from "../middleware/apiKeyMiddleware.js";
import rateLimiter from "../middleware/rateLimiter.js";
import { logUsage } from "../services/usageService.js";
import redis from "../config/redis.js";

const router = express.Router();

const COST_PER_CALL = 0.05;


router.get("/", rateLimiter, async (req, res) => {
  try {
    const apiKey = req.headers["x-api-key"] || "anonymous";

    
    const today = new Date().toISOString().split("T")[0];
const usageKey = `usage:${apiKey}:${today}`;

    await redis.incr(usageKey);

    res.json({ message: "API working 🚀" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


router.get(
  "/data",
  rateLimiter,
  apiKeyMiddleware,
  async (req, res) => {
    try {
      
      await logUsage(req.apiUser, req.apiKey, "/data");

      
      const usageKey = `usage:${req.apiKey}`;
      await redis.incr(usageKey);

      res.json({
        message: "API response success",
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;