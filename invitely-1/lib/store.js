// En production sur Vercel, ce module utilise Redis (integration Upstash,
// disponible depuis Vercel Marketplace) pour que les reponses des invites
// persistent reellement entre les appels de fonctions serverless. Sans Redis
// configure (ex: developpement local), on bascule sur un stockage en
// memoire -- pratique pour tester, mais NON persistant en production (chaque
// fonction serverless a sa propre memoire).

let redisClient = null;
const hasRedis = Boolean(
  process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
);

async function getRedis() {
  if (!hasRedis) return null;
  if (!redisClient) {
    const { Redis } = await import("@upstash/redis");
    redisClient = new Redis({
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
    });
  }
  return redisClient;
}

const memoryStore = globalThis.__invitelyMemoryStore || new Map();
globalThis.__invitelyMemoryStore = memoryStore;
const memoryLists = globalThis.__invitelyMemoryLists || new Map();
globalThis.__invitelyMemoryLists = memoryLists;

export async function storeSet(key, value) {
  const redis = await getRedis();
  if (redis) return redis.set(key, value);
  memoryStore.set(key, value);
}

export async function storeGet(key) {
  const redis = await getRedis();
  if (redis) return redis.get(key);
  return memoryStore.get(key) ?? null;
}

export async function storePush(listKey, item) {
  const redis = await getRedis();
  if (redis) return redis.rpush(listKey, JSON.stringify(item));
  const arr = memoryLists.get(listKey) || [];
  arr.push(item);
  memoryLists.set(listKey, arr);
}

export async function storeList(listKey) {
  const redis = await getRedis();
  if (redis) {
    const raw = await redis.lrange(listKey, 0, -1);
    return raw.map((r) => (typeof r === "string" ? JSON.parse(r) : r));
  }
  return memoryLists.get(listKey) || [];
}

export const isUsingPersistentStore = hasRedis;
