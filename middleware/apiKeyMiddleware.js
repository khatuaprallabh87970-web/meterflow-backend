import supabase from "../config/db.js";

const apiKeyMiddleware = async (req, res, next) => {
  try {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey) {
      return res.status(401).json({ error: "API key required" });
    }

    const { data } = await supabase
      .from("api_keys")
      .select("*")
      .eq("api_key", apiKey)
      .single();

    if (!data) {
      return res.status(403).json({ error: "Invalid API key" });
    }

    req.apiUser = data.user_id;
    req.apiKey = apiKey;

    next();

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default apiKeyMiddleware;