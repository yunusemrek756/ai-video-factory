import "dotenv/config";
import IORedis from "ioredis";

declare global {
   
  var __redis: IORedis | undefined;
}

export const redis =
  globalThis.__redis ??
  new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    maxRetriesPerRequest: null,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__redis = redis;
}
