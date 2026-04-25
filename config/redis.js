import Redis from "ioredis";

const redis = new Redis({
  host: "redis-11813.c305.ap-south-1-1.ec2.cloud.redislabs.com",
  port: 11813,
  username: "default",
  password: "t9Uj1IdiTONLpKMdXvMRbqCbnonE68t9",
});

redis.on("connect", () => {
  console.log("✅ Redis Connected");
});

redis.on("error", (err) => {
  console.log("❌ Redis Error:", err);
});

export default redis;