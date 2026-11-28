import { createClient } from "redis";

let client = null;

const connectRedis = async () => {
  try {
    client = createClient({
      url: process.env.REDIS_URL || "redis://127.0.0.1:6379",
    });

    client.on("error", (err) => console.error("Redis Client Error:", err));
    client.on("connect", () => console.log("Redis connected ....."));
    client.on("reconnecting", () => console.log("Redis reconnecting..."));

    await client.connect();

    return client;
  } catch (error) {
    console.error("Redis connection failed :(", error.message);
  }
};

export const getClient = () => {
  if (!client || !client.isOpen) {
    throw new Error("Redis client is not connected", { cause: 500 });
  }
  return client;
};

export default connectRedis;
