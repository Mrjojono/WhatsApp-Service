/**
 * Fabrique des files BullMQ : options communes (reessais exponentiels, retention),
 * workers journalises, comptage des taches.
 */
import { Queue, Worker, type Processor, type WorkerOptions } from "bullmq"
import { env } from "../config/env.js"
import { logger } from "./logger.js"

/** Convertit REDIS_URL (redis:// ou rediss://) en options de connexion BullMQ/ioredis. */
export function redisConnection(url = env.REDIS_URL) {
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

export const QUEUE_STATES = ["waiting", "active", "delayed", "failed"] as const

export function createQueue<T>(name: string, attempts: number) {
  return new Queue<T>(name, {
    connection: redisConnection(),
    defaultJobOptions: {
      attempts,
      backoff: { type: "exponential", delay: 5000 }, // 5s, 10s, 20s, 40s...
      removeOnComplete: { age: 24 * 3600 },
      removeOnFail: { age: 7 * 24 * 3600 },
    },
  })
}

export function createWorker<T>(name: string, processor: Processor<T>, options: Omit<WorkerOptions, "connection"> = {}) {
  const worker = new Worker<T>(name, processor, { connection: redisConnection(), ...options })
  worker.on("error", (err) => logger.error({ queue: name, err: err.message }, "Erreur de worker"))
  return worker
}

/** Derniere tentative autorisee pour ce job ? */
export const isLastAttempt = (job: { attemptsMade: number; opts: { attempts?: number } }) =>
  job.attemptsMade + 1 >= (job.opts.attempts ?? 1)

/** Compteurs d'une file par etat (0 si Redis est indisponible). */
export async function queueCounts(queue: Queue) {
  return queue.getJobCounts(...QUEUE_STATES).catch(() => ({}) as Record<string, number>)
}

/** Retire un job s'il existe (annulation, relance). */
export const removeJob = (queue: Queue, jobId: string) => queue.remove(jobId).catch(() => 0)
