/**
 * File d'envoi (BullMQ). Le job ne contient que l'ID du message :
 * la base reste la source de verite (contenu, statut, annulation).
 */
import { Queue, Worker, type Job } from "bullmq"
import { env } from "../../config/env.js"
import { logger } from "../../infra/logger.js"
import { redisConnection } from "../../infra/redis.js"

export const SEND_QUEUE = "send-messages"

export interface SendJob {
  messageId: string
}

export const sendQueue = new Queue<SendJob>(SEND_QUEUE, {
  connection: redisConnection(),
  defaultJobOptions: {
    attempts: env.SEND_MAX_ATTEMPTS,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { age: 24 * 3600 },
    removeOnFail: { age: 7 * 24 * 3600 },
  },
})

export async function enqueueSend(messageId: string, scheduledAt?: Date | null) {
  const delay = scheduledAt ? Math.max(0, scheduledAt.getTime() - Date.now()) : 0
  // jobId = messageId : permet d'annuler / relancer un message precis
  await sendQueue.add("send", { messageId }, { jobId: messageId, delay })
}

export async function removeSendJob(messageId: string) {
  await sendQueue.remove(messageId).catch(() => 0)
}

export function startSendWorker(process: (messageId: string, job: Job<SendJob>) => Promise<unknown>) {
  // Debit max : SEND_RATE_PER_SECOND (ex: 0.5 => 1 message toutes les 2 s)
  const max = Math.max(1, Math.ceil(env.SEND_RATE_PER_SECOND))
  const duration = Math.round((1000 * max) / env.SEND_RATE_PER_SECOND)

  const worker = new Worker<SendJob>(SEND_QUEUE, (job) => process(job.data.messageId, job), {
    connection: redisConnection(),
    concurrency: 5,
    limiter: { max, duration },
  })
  worker.on("error", (err) => logger.error({ err: err.message }, "Erreur worker d'envoi"))
  return worker
}
