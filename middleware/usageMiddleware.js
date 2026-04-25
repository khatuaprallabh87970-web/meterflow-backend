import redis from "../config/redis.js";

export const trackUsage = async (req, res, next) => {
  try {
    
    const userId = req.user.userId || req.user.id;

    
    const today = new Date().toISOString().split("T")[0];

    
    const key = `usage:${userId}:${today}`;

    
    await redis.incr(key);

    next();

  } catch (err) {
    console.error("Usage tracking error:", err.message);
    next(); // don't block request
  }
};