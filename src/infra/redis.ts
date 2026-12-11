import type { ConnectionOptions } from "bullmq"
import { env } from "../config/env.js"

/** Convertit REDIS_URL (redis:// ou rediss://) en options de connexion BullMQ/ioredis. */
export function redisConnection(url = env.REDIS_URL): ConnectionOptions {
  const u = new URL(url)
  const db = u.pathname && u.pathname !== "/" ? Number(u.pathname.slice(1)) : 0
  return {
    host: u.hostname,
    port: Number(u.port) || 6379,
    username: u.username ? decodeURIComponent(u.username) : undefined,
    password: u.password ? decodeURIComponent(u.password) : undefined,
    db: Number.isFinite(db) ? db : 0,
    tls: u.protocol === "rediss:" ? {} : undefined,
    // Requis par BullMQ pour les workers
    maxRetriesPerRequest: null,
  }
}
