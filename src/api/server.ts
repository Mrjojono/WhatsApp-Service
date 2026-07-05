import path from "path"
import { fileURLToPath } from "url"
import Fastify from "fastify"
import cors from "@fastify/cors"
import rateLimit from "@fastify/rate-limit"
import fastifyStatic from "@fastify/static"

import authPlugin from "./plugin/auth.js"
import messageRoutes from "./routes/messages.js"
import sessionRoutes from "./routes/sessions.js"
import adminRoutes from "./routes/admin.js"
import webhookRoutes from "./routes/webhooks.js"
import preferenceRoutes from "./routes/preferences.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BUILD_DIR = path.join(__dirname, "..", "..", "frontend", "build")

export async function buildServer() {
  const app = Fastify({
    logger: {
      transport: {
        target: "pino-pretty",
        options: { translateTime: true, ignore: "pid,hostname" },
      },
    },
  })

  await app.register(cors, { origin: true })

  await app.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
  })

  // ── API routes (en premier pour priorite) ────────────────────
  await app.register(authPlugin)
  await app.register(messageRoutes)
  await app.register(sessionRoutes)
  await app.register(adminRoutes)
  await app.register(webhookRoutes)
  await app.register(preferenceRoutes)

  app.get("/health", async () => ({
    status: "ok",
    uptime: process.uptime(),
  }))

  // ── Fichiers statiques (Svelte) ──────────────────────────────
  const buildExists = await import("fs")
    .then((fs) => fs.promises.stat(BUILD_DIR))
    .then(() => true)
    .catch(() => false)

  if (buildExists) {
    await app.register(fastifyStatic, {
      root: BUILD_DIR,
      prefix: "/",
      wildcard: false,
      setHeaders(res, filePath) {
        if (filePath.includes("/_app/")) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable")
        }
      },
    })

    // SPA fallback : toute route non-API → index.html
    app.setNotFoundHandler(async (_request, reply) => {
      if (_request.url.startsWith("/api/")) {
        return reply.status(404).send({ error: "Route API introuvable" })
      }
      return reply.sendFile("index.html")
    })
  }

  return app
}
