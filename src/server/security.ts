/** En-tetes de securite, CORS, envoi de fichiers et limitation de debit par tenant. */
import cors from "@fastify/cors"
import helmet from "@fastify/helmet"
import multipart from "@fastify/multipart"
import rateLimit from "@fastify/rate-limit"
import fp from "fastify-plugin"
import { env } from "../config/env.js"
import { tooMany } from "../common/errors.js"

export const security = fp(
  async (app) => {
    // CSP desactivee : le dashboard SvelteKit et Swagger UI utilisent des scripts inline
    await app.register(helmet, {
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
    await app.register(cors, {
      origin: env.CORS_ORIGINS.length > 0 ? env.CORS_ORIGINS : false,
    })
    await app.register(multipart, {
      limits: { fileSize: env.MEDIA_MAX_BYTES, files: 1 },
    })
  },
  { name: "security" },
)

/** A enregistrer apres l'authentification : la limite s'applique par tenant. */
export const tenantRateLimit = fp(
  async (app) => {
    await app.register(rateLimit, {
      hook: "preHandler",
      max: (request) => (request.auth?.isAdmin ? env.RATE_LIMIT_MAX * 10 : env.RATE_LIMIT_MAX),
      timeWindow: "1 minute",
      keyGenerator: (request) => (request.auth ? `tenant:${request.auth.tenantId}` : `ip:${request.ip}`),
      allowList: (request) => !request.url.startsWith("/api/") || request.url.startsWith("/api/v1/events"),
      errorResponseBuilder: (_req, ctx) => tooMany(`Trop de requetes : limite de ${ctx.max} par minute`),
    })
  },
  { name: "rate-limit", dependencies: ["auth"] },
)
