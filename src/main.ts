/**
 * Point d'entree : API HTTP + workers (envoi, webhooks) + sessions WhatsApp.
 *
 * Le service doit tourner en UNE seule instance : les sockets WhatsApp vivent
 * en memoire dans ce processus, et le worker d'envoi les utilise directement.
 */
import { env } from "./config/env.js"
import { logger, silenceLibsignalNoise } from "./infra/logger.js"
import { prisma } from "./infra/prisma.js"
import { buildApp } from "./app.js"
import { ensureSystemTenant } from "./modules/auth/auth.plugin.js"
import { messagesService, wireMessageEvents } from "./modules/messages/messages.service.js"
import { sendQueue, startSendWorker } from "./modules/messages/send.queue.js"
import { deliveryQueue, startWebhookDispatcher } from "./modules/webhooks/webhooks.service.js"
import { sessionManager } from "./modules/whatsapp/session-manager.js"

const log = logger.child({ module: "main" })

async function main() {
  silenceLibsignalNoise()

  await prisma.$queryRaw`SELECT 1`
  await ensureSystemTenant()
  const interrupted = await messagesService.recoverInterrupted()
  if (interrupted > 0) log.warn({ count: interrupted }, "Envois interrompus marques en echec")

  const app = await buildApp()
  wireMessageEvents()
  const sendWorker = startSendWorker((id, job) => messagesService.processSend(id, job))
  const webhooks = startWebhookDispatcher()

  await app.listen({ port: env.PORT, host: env.HOST })
  const restored = await sessionManager.restore()

  log.info(
    { url: `http://localhost:${env.PORT}`, docs: `http://localhost:${env.PORT}/api-docs`, sessions: restored },
    "WhatsApp Service pret",
  )

  let stopping = false
  const shutdown = async (signal: string) => {
    if (stopping) return
    stopping = true
    log.info({ signal }, "Arret en cours...")
    const force = setTimeout(() => process.exit(1), 15_000)
    force.unref()
    try {
      await app.close()
      await sendWorker.close()
      await webhooks.close()
      await sessionManager.shutdown()
      await Promise.all([sendQueue.close(), deliveryQueue.close()])
      await prisma.$disconnect()
    } catch (err) {
      log.error({ err }, "Erreur pendant l'arret")
    }
    process.exit(0)
  }
  process.on("SIGINT", () => void shutdown("SIGINT"))
  process.on("SIGTERM", () => void shutdown("SIGTERM"))
}

process.on("unhandledRejection", (err) => log.error({ err }, "Promesse rejetee non geree"))

main().catch((err) => {
  log.fatal({ err }, "Echec du demarrage")
  process.exit(1)
})
