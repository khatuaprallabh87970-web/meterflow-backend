import supabase from "../config/db.js";
import redis from "../config/redis.js";



export const getUsageStats = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    
    const keys = await redis.keys(`usage:${userId}:*`);

    let totalCalls = 0;

    for (let key of keys) {
      const val = await redis.get(key);

      if (val !== null) {
        totalCalls += parseInt(val);
      }
    }

    const totalCost = totalCalls * 0.05;

    const BILLING_THRESHOLD = 50;
    let triggerPayment = false;

    if (totalCost >= BILLING_THRESHOLD) {
      triggerPayment = true;
    }

    res.json({
      totalCalls: totalCalls || 0,
      totalCost: Number(totalCost.toFixed(2)),
      triggerPayment,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};



export const getAdvancedAnalytics = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    const keys = await redis.keys(`usage:${userId}:*`);

    const data = [];

    for (let key of keys) {
      const count = await redis.get(key);
      const date = key.split(":")[2];

      data.push({
        date,
        count: Number(count),
      });
    }

    data.sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};



export const getDailyUsage = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    const { data, error } = await supabase
      .from("usage_logs")
      .select("created_at")
      .eq("user_id", userId);

    if (error) throw error;

    const grouped = {};

    data.forEach((item) => {
      const date = new Date(item.created_at).toLocaleDateString();
      if (!grouped[date]) grouped[date] = 0;
      grouped[date]++;
    });

    const result = Object.keys(grouped).map((date) => ({
      date,
      count: grouped[date],
    }));

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};



export const getUsageChart = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    const { data, error } = await supabase
      .from("usage_logs")
      .select("created_at")
      .eq("user_id", userId);

    if (error) throw error;

    const grouped = {};

    data.forEach((item) => {
      const date = new Date(item.created_at).toLocaleDateString();
      grouped[date] = (grouped[date] || 0) + 1;
    });

    const result = Object.keys(grouped).map((date) => ({
      date,
      count: grouped[date],
    }));

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};