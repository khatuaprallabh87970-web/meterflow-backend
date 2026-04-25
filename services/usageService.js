import supabase from "../config/db.js";

export const logUsage = async (userId, apiKey, endpoint) => {
  await supabase.from("usage_logs").insert([
    {
      user_id: userId,
      api_key: apiKey,
      endpoint,
    },
  ]);
};