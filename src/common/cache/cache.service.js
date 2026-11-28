import { getClient } from "./redis.connection.js";


export const setString = async (key, value, expiresInSeconds = null) => {
  const client = getClient();
  const options = {};
  if (expiresInSeconds) options.EX = expiresInSeconds;
  return await client.set(key, value, options);
};

export const getString = async (key) => {
  const client = getClient();
  return await client.get(key);
};

export const setNumber = async (key, value, expiresInSeconds = null) => {
  const client = getClient();
  const options = {};
  if (expiresInSeconds) options.EX = expiresInSeconds;
  return await client.set(key, value.toString(), options);
};

export const increment = async (key, amount = 1) => {
  const client = getClient();
  return await client.incrBy(key, amount);
};

export const decrement = async (key, amount = 1) => {
  const client = getClient();
  return await client.decrBy(key, amount);
};


export const setHash = async (key, data, expiresInSeconds = null) => {
  const client = getClient();
  
  const cleanData = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined && v !== null) cleanData[k] = v.toString();
  }
  const result = await client.hSet(key, cleanData);
  if (expiresInSeconds) await client.expire(key, expiresInSeconds);
  return result;
};

export const setHashField = async (key, field, value) => {
  const client = getClient();
  return await client.hSet(key, field, value.toString());
};

export const getHash = async (key) => {
  const client = getClient();
  return await client.hGetAll(key);
};

export const getHashField = async (key, field) => {
  const client = getClient();
  return await client.hGet(key, field);
};

export const deleteHashField = async (key, field) => {
  const client = getClient();
  return await client.hDel(key, field);
};

export const hashFieldExists = async (key, field) => {
  const client = getClient();
  return await client.hExists(key, field);
};


export const pushToList = async (key, value, direction = "right") => {
  const client = getClient();
  return direction === "left"
    ? await client.lPush(key, value)
    : await client.rPush(key, value);
};

export const popFromList = async (key, direction = "left") => {
  const client = getClient();
  return direction === "left"
    ? await client.lPop(key)
    : await client.rPop(key);
};

export const getListRange = async (key, start = 0, stop = -1) => {
  const client = getClient();
  return await client.lRange(key, start, stop);
};

export const getListLength = async (key) => {
  const client = getClient();
  return await client.lLen(key);
};

export const trimList = async (key, start, stop) => {
  const client = getClient();
  return await client.lTrim(key, start, stop);
};


export const addToSet = async (key, ...members) => {
  const client = getClient();
  return await client.sAdd(key, members);
};
export const removeFromSet = async (key, ...members) => {
  const client = getClient();
  return await client.sRem(key, members);
};

export const getSetMembers = async (key) => {
  const client = getClient();
  return await client.sMembers(key);
};

export const isMemberOfSet = async (key, member) => {
  const client = getClient();
  return await client.sIsMember(key, member);
};

export const getSetSize = async (key) => {
  const client = getClient();
  return await client.sCard(key);
};


export const deleteKey = async (...keys) => {
  const client = getClient();
  return await client.del(keys);
};

export const keyExists = async (key) => {
  const client = getClient();
  return await client.exists(key);
};

export const setExpiry = async (key, seconds) => {
  const client = getClient();
  return await client.expire(key, seconds);
};

export const getTTL = async (key) => {
  const client = getClient();
  return await client.ttl(key);
};

export const getKeysByPattern = async (pattern) => {
  const client = getClient();
  return await client.keys(pattern);
};

export const deleteKeysByPattern = async (pattern) => {
  const client = getClient();
  const keys = await client.keys(pattern);
  if (keys.length > 0) {
    return await client.del(keys);
  }
  return 0;
};

export const getCacheInfo = async () => {
  const client = getClient();
  const info = await client.info("server");
  const dbSize = await client.dbSize();
  const memory = await client.info("memory");

  return {
    connected: client.isOpen,
    dbSize,
    serverInfo: info.split("\r\n").slice(0, 10).join("\n"),
    memoryInfo: memory.split("\r\n").slice(0, 5).join("\n"),
  };
};
