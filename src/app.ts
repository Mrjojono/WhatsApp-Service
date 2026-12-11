/**
 * Construction de l'application HTTP (sans demarrer l'ecoute ni les workers) :
 * utilisee par main.ts et par les tests d'integration (app.inject).
 */
import { stat } from "node:fs/promises"
import path from "node:path"
import cors from "@fastify/cors"
import helmet from "@fastify/helmet"
import multipart from "@fastify/multipart"
import rateLimit from "@fastify/rate-limit"
import fastifyStatic from "@fastify/static"
import swagger from "@fastify/swagger"
import swaggerUi from "@fastify/swagger-ui"
import Fastify, { type FastifyError } from "fastify"
import {
  hasZodFastifySchemaValidationErrors,
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod"
import { env } from "./config/env.js"
import { randomToken } from "./infra/crypto.js"
import { AppError } from "./infra/errors.js"
import { envelope } from "./infra/http.js"
import { logger } from "./infra/logger.js"
import { Prisma, prisma } from "./infra/prisma.js"
import apiKeyRoutes from "./modules/api-keys/api-keys.routes.js"
import auditRoutes from "./modules/audit/audit.routes.js"
import authPlugin from "./modules/auth/auth.plugin.js"
import contactRoutes from "./modules/contacts/contacts.routes.js"
import eventsRoutes from "./modules/events/events.routes.js"
import mediaRoutes from "./modules/media/media.routes.js"
import messageRoutes from "./modules/messages/messages.routes.js"
import { metricsPlugin } from "./modules/metrics/metrics.js"
import { sendQueue } from "./modules/messages/send.queue.js"
import sessionRoutes from "./modules/sessions/sessions.routes.js"
import statsRoutes from "./modules/stats/stats.routes.js"
import tenantRoutes from "./modules/tenants/tenants.routes.js"
import webhookRoutes from "./modules/webhooks/webhooks.routes.js"

const httpLog = logger.child({ module: "http" })

export async function buildApp() {
  const app = Fastify({
    loggerInstance: httpLog,
    disableRequestLogging: true,
    trustProxy: true,
    bodyLimit: 4 * 1024 * 1024,
    // Identifiant de requete : repris de X-Request-Id s'il est sain, sinon genere
    requestIdHeader: "x-request-id",
    genReqId: () => `req_${randomToken(10)}`,
  }).withTypeProvider<ZodTypeProvider>()

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  // ─── Format de reponse : { success, data, meta? } / { success: false, error } ───
  const fail = (request: { id: string }, code: string, message: string, details?: unknown) => ({
    success: false as const,
    error: { code, message, requestId: request.id, ...(details !== undefined ? { details } : {}) },
  })

  app.addHook("onRequest", async (request, reply) => {
    if (!/^[\w-]{1,64}$/.test(request.id)) request.id = `req_${randomToken(10)}`
    reply.header("X-Request-Id", request.id)
  })

  app.addHook("preSerialization", async (request, _reply, payload) =>
    request.url.startsWith("/api/") ? envelope(payload) : payload,
  )

  app.setErrorHandler((err: FastifyError, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(err)) {
      return reply.status(400).send(
        fail(
          request,
          "VALIDATION_ERROR",
          "Requete invalide",
          err.validation.map((v) => ({ path: `${err.validationContext ?? ""}${v.instancePath}`, message: v.message })),
        ),
      )
    }
    if (err instanceof AppError) return reply.status(err.status).send(fail(request, err.code, err.message, err.details))
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") return reply.status(404).send(fail(request, "NOT_FOUND", "Ressource introuvable"))
      if (err.code === "P2002") return reply.status(409).send(fail(request, "CONFLICT", "Cette ressource existe deja"))
    }
    if (err.statusCode && err.statusCode < 500) {
      const code = (err.code ?? "ERROR").replace(/^FST_ERR_/, "").toUpperCase()
      return reply.status(err.statusCode).send(fail(request, code, err.message))
    }
    request.log.error({ err, url: request.url, requestId: request.id }, "Erreur interne")
    return reply.status(500).send(fail(request, "INTERNAL_ERROR", "Erreur interne du serveur"))
  })

  app.addHook("onResponse", async (request, reply) => {
    if (!request.url.startsWith("/api/")) return
    const line = `${request.method} ${request.url.split("?")[0]} ${reply.statusCode} ${reply.elapsedTime.toFixed(0)}ms`
    if (reply.statusCode >= 500) httpLog.error(line)
    else if (reply.statusCode >= 400) httpLog.warn(line)
    else httpLog.debug(line)
  })

  // ─── Securite ──────────────────────────────────────────────────
  // CSP desactivee : le dashboard SvelteKit et Swagger UI utilisent des scripts inline
  await app.register(helmet, { contentSecurityPolicy: false, crossOriginEmbedderPolicy: false })
  await app.register(cors, { origin: env.CORS_ORIGINS.length > 0 ? env.CORS_ORIGINS : false })
  await app.register(multipart, { limits: { fileSize: env.MEDIA_MAX_BYTES, files: 1 } })

  // ─── Documentation OpenAPI (generee depuis les schemas zod) ───────
  await app.register(swagger, {
    openapi: {
      info: {
        title: "WhatsApp Service API",
        version: "2.0.0",
        description: "Pont API multi-tenant pour WhatsApp. Authentification : en-tete X-API-Key.",
      },
      components: { securitySchemes: { apiKey: { type: "apiKey", in: "header", name: "X-API-Key" } } },
      security: [{ apiKey: [] }],
    },
    transform: jsonSchemaTransform,
  })
  await app.register(swaggerUi, { routePrefix: "/api-docs" })

  // Authentification (hook onRequest), puis limitation de debit par tenant (preHandler)
  await app.register(authPlugin)
  await app.register(rateLimit, {
    hook: "preHandler",
    max: (request) => (request.auth?.isAdmin ? env.RATE_LIMIT_MAX * 10 : env.RATE_LIMIT_MAX),
    timeWindow: "1 minute",
    keyGenerator: (request) => (request.auth ? `tenant:${request.auth.tenantId}` : `ip:${request.ip}`),
    allowList: (request) => !request.url.startsWith("/api/") || request.url.startsWith("/api/v1/events"),
    errorResponseBuilder: (_req, ctx) => new AppError(429, "RATE_LIMITED", `Trop de requetes : limite de ${ctx.max} par minute`),
  })

  // ─── Routes API ────────────────────────────────────────────────
  await app.register(sessionRoutes)
  await app.register(messageRoutes)
  await app.register(mediaRoutes)
  await app.register(webhookRoutes)
  await app.register(contactRoutes)
  await app.register(apiKeyRoutes)
  await app.register(tenantRoutes)
  await app.register(statsRoutes)
  await app.register(eventsRoutes)
  await app.register(auditRoutes)
  await app.register(metricsPlugin)

  app.get("/health", { schema: { hide: true } }, async () => ({ status: "ok", uptime: Math.round(process.uptime()) }))

  app.get("/ready", { schema: { hide: true } }, async (_request, reply) => {
    const checks: Record<string, string> = {}
    await prisma.$queryRaw`SELECT 1`.then(() => (checks.database = "ok")).catch((e: Error) => (checks.database = e.message))
    await sendQueue
      .getJobCounts("waiting")
      .then(() => (checks.redis = "ok"))
      .catch((e: Error) => (checks.redis = e.message))
    const ok = Object.values(checks).every((v) => v === "ok")
    return reply.status(ok ? 200 : 503).send({ status: ok ? "ready" : "degraded", checks })
  })

  // ─── Dashboard (build SvelteKit) ───────────────────────────────
  const hasFrontend = await stat(path.join(env.FRONTEND_DIR, "index.html")).then(() => true, () => false)
  if (hasFrontend) {
    await app.register(fastifyStatic, {
      root: env.FRONTEND_DIR,
      wildcard: false,
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}_app${path.sep}immutable${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable")
        }
      },
    })
  }

  app.setNotFoundHandler(async (request, reply) => {
    if (request.url.startsWith("/api/") || !hasFrontend || request.method !== "GET") {
      return reply.status(404).send(fail(request, "NOT_FOUND", "Route introuvable"))
    }
    // URLs propres : /dashboard -> dashboard.html, sinon fallback SPA
    const pathname = decodeURIComponent(new URL(request.url, "http://x").pathname).replace(/\/+$/, "")
    const candidates = pathname ? [`${pathname.slice(1)}.html`, `${pathname.slice(1)}/index.html`] : ["index.html"]
    for (const file of candidates) {
      if (file.includes("..")) break
      const exists = await stat(path.join(env.FRONTEND_DIR, file)).then((s) => s.isFile(), () => false)
      if (exists) return reply.sendFile(file)
    }
    return reply.status(404).sendFile("404.html")
  })

  return app
}
