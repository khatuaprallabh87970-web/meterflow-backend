import supabase from "../config/db.js";
import { generateApiKey } from "../utils/generateApiKey.js";

// create key
export const createApiKey = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    const key = generateApiKey();

    const { data, error } = await supabase
      .from("api_keys")
      .insert([{ user_id: userId, api_key: key }])
      .select();

    if (error) throw error;

    res.json(data[0]);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// get keys
export const getApiKeys = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from("api_keys")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};