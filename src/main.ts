/**
 * Point d'entree : API HTTP + workers (envoi, webhooks) + sessions WhatsApp.
 *
 * Le service doit tourner en UNE seule instance : les sockets WhatsApp vivent
 * en memoire dans ce processus, et le worker d'envoi les utilise directement.
 */
import { env } from "./config/env.js"
import { logger, silenceLibsignalNoise } from "./infra/logger.js"
import { disconnectDatabase, pingDatabase } from "./infra/prisma.js"
import { buildApp } from "./app.js"
import { messageProcessor, wireMessageEvents } from "./modules/messages/message-processor.js"
import { sendQueue, startSendWorker } from "./modules/messages/send.queue.js"
import { tenantsService } from "./modules/tenants/tenants.service.js"
import { deliveryQueue, startWebhookDispatcher } from "./modules/webhooks/webhook-delivery.js"
import { sessionManager } from "./modules/whatsapp/session-manager.js"

const log = logger.child({ module: "main" })
const FORCED_EXIT_MS = 15_000

async function main() {
  silenceLibsignalNoise()

  await pingDatabase()
  await tenantsService.systemTenantId()
  const interrupted = await messageProcessor.recoverInterrupted()
  if (interrupted > 0) log.warn({ count: interrupted }, "Envois interrompus marques en echec")

  const app = await buildApp()
  wireMessageEvents()
  const sendWorker = startSendWorker((id, job) => messageProcessor.processSend(id, job))
  const webhooks = startWebhookDispatcher()

  await app.listen({ port: env.PORT, host: env.HOST })
  const restored = await sessionManager.restore()
  log.info({ url: `http://localhost:${env.PORT}`, docs: `http://localhost:${env.PORT}/api-docs`, sessions: restored }, "WhatsApp Service pret")

  let stopping = false
  const shutdown = async (signal: string) => {
    if (stopping) return
    stopping = true
    log.info({ signal }, "Arret en cours...")
    setTimeout(() => process.exit(1), FORCED_EXIT_MS).unref()
    try {
      await app.close()
      await sendWorker.close()
      await webhooks.close()
      await sessionManager.shutdown()
      await Promise.all([sendQueue.close(), deliveryQueue.close()])
      await disconnectDatabase()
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
