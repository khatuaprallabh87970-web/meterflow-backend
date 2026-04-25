import redis from "../config/redis.js";

const RATE_LIMIT = 5; // max requests
const WINDOW = 60; // seconds

const rateLimiter = async (req, res, next) => {
  try {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey) {
      return res.status(400).json({ error: "API key required" });
    }

    const key = `rate:${apiKey}`;

    const current = await redis.get(key);

    if (current && Number(current) >= RATE_LIMIT) {
      return res.status(429).json({
        error: "Rate limit exceeded",
      });
    }

    if (current) {
      await redis.incr(key);
    } else {
      await redis.set(key, 1, "EX", WINDOW); // expire in 60 sec
    }

    next();

  } catch (err) {
    console.error("Rate limiter error:", err);
    next(); // don’t block request if Redis fails
  }
};

export default rateLimiter;