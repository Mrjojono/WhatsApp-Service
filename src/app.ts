/**
 * Construction de l'application HTTP (sans demarrer l'ecoute ni les workers) :
 * utilisee par main.ts et par les tests d'integration (app.inject).
 */
import Fastify from "fastify"
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from "fastify-type-provider-zod"
import apiKeyRoutes from "./modules/api-keys/api-keys.routes.js"
import auditRoutes from "./modules/audit/audit.routes.js"
import authPlugin from "./modules/auth/auth.plugin.js"
import authRoutes from "./modules/auth/auth.routes.js"
import contactRoutes from "./modules/contacts/contacts.routes.js"
import conversationRoutes from "./modules/conversations/conversations.routes.js"
import eventsRoutes from "./modules/events/events.routes.js"
import healthRoutes from "./modules/health/health.routes.js"
import mediaRoutes from "./modules/media/media.routes.js"
import messageRoutes from "./modules/messages/messages.routes.js"
import { metricsPlugin } from "./modules/metrics/metrics.plugin.js"
import sessionRoutes from "./modules/sessions/sessions.routes.js"
import statsRoutes from "./modules/stats/stats.routes.js"
import tenantRoutes from "./modules/tenants/tenants.routes.js"
import usageRoutes from "./modules/usage/usage.routes.js"
import webhookRoutes from "./modules/webhooks/webhooks.routes.js"
import { errorHandler } from "./server/error-handler.js"
import { frontend } from "./server/frontend.js"
import { openApi } from "./server/openapi.js"
import { httpLog, newRequestId, requestContext } from "./server/request-context.js"
import { security, tenantRateLimit } from "./server/security.js"

const API_MODULES = [
  authRoutes,
  sessionRoutes,
  messageRoutes,
  conversationRoutes,
  mediaRoutes,
  webhookRoutes,
  contactRoutes,
  apiKeyRoutes,
  tenantRoutes,
  statsRoutes,
  usageRoutes,
  eventsRoutes,
  auditRoutes,
]

export async function buildApp() {
  const app = Fastify({
    loggerInstance: httpLog,
    disableRequestLogging: true,
    trustProxy: true,
    bodyLimit: 4 * 1024 * 1024,
    requestIdHeader: "x-request-id",
    genReqId: newRequestId,
  }).withTypeProvider<ZodTypeProvider>()

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)
  await app.register(requestContext)
  await app.register(errorHandler)
  await app.register(security)
  await app.register(openApi)
  // Authentification (onRequest), puis limitation de debit par tenant (preHandler)
  await app.register(authPlugin)
  await app.register(tenantRateLimit)

  for (const routes of API_MODULES) await app.register(routes)
  await app.register(metricsPlugin)
  await app.register(healthRoutes)
  await app.register(frontend)

  return app
}
