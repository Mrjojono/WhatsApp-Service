import type { FastifyReply } from "fastify"
import { errorMessage } from "../../common/errors.js"
import { pingDatabase } from "../../infra/prisma.js"
import { sendQueue } from "../messages/send.queue.js"

/** Resultat d'une verification : "ok" ou le message d'erreur. */
const check = (probe: () => Promise<unknown>) => probe().then(() => "ok", errorMessage)

export const healthController = {
  /** Le processus repond. */
  live: async () => ({ status: "ok", uptime: Math.round(process.uptime()) }),

  /** Les dependances (PostgreSQL, Redis) repondent. */
  async ready(_request: unknown, reply: FastifyReply) {
    const checks = { database: await check(pingDatabase), redis: await check(() => sendQueue.getJobCounts("waiting")) }
    const ok = Object.values(checks).every((v) => v === "ok")
    return reply.status(ok ? 200 : 503).send({ status: ok ? "ready" : "degraded", checks })
  },
}
