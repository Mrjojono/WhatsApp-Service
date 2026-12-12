/**
 * File d'envoi (BullMQ). Le job ne contient que l'ID du message :
 * la base reste la source de verite (contenu, statut, annulation).
 */
import type { Job } from "bullmq"
import { env } from "../../config/env.js"
import { createQueue, createWorker, removeJob } from "../../infra/queue.js"

export const SEND_QUEUE = "send-messages"

export interface SendJob {
  messageId: string
}

export const sendQueue = createQueue<SendJob>(SEND_QUEUE, env.SEND_MAX_ATTEMPTS)

/** Planifie l'envoi (jobId = messageId : annulation / relance ciblees). */
export async function enqueueSend(messageId: string, scheduledAt?: Date | null) {
  const delay = scheduledAt ? Math.max(0, scheduledAt.getTime() - Date.now()) : 0
  await sendQueue.add("send", { messageId }, { jobId: messageId, delay })
}

export const removeSendJob = (messageId: string) => removeJob(sendQueue, messageId)

export function startSendWorker(process: (messageId: string, job: Job<SendJob>) => Promise<unknown>) {
  // Debit max : SEND_RATE_PER_SECOND (ex: 0.5 => 1 message toutes les 2 s)
  const max = Math.max(1, Math.ceil(env.SEND_RATE_PER_SECOND))
  const duration = Math.round((1000 * max) / env.SEND_RATE_PER_SECOND)
  return createWorker<SendJob>(SEND_QUEUE, (job) => process(job.data.messageId, job), { concurrency: 5, limiter: { max, duration } })
}
