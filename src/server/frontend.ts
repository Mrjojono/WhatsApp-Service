/**
 * Dashboard (build statique SvelteKit) : fichiers, URLs propres (/dashboard -> dashboard.html)
 * et repli sur 404.html. Les routes /api inconnues repondent en JSON.
 */
import { stat } from "node:fs/promises"
import path from "node:path"
import fastifyStatic from "@fastify/static"
import fp from "fastify-plugin"
import { env } from "../config/env.js"
import { failure } from "../common/http.js"

const isFile = (file: string) =>
  stat(path.join(env.FRONTEND_DIR, file)).then(
    (s) => s.isFile(),
    () => false,
  )

/** Fichiers HTML candidats pour un chemin propre. */
function candidates(url: string) {
  const pathname = decodeURIComponent(new URL(url, "http://x").pathname).replace(/\/+$/, "")
  if (!pathname) return ["index.html"]
  if (pathname.includes("..")) return []
  return [`${pathname.slice(1)}.html`, `${pathname.slice(1)}/index.html`]
}

export const frontend = fp(
  async (app) => {
    const hasFrontend = await isFile("index.html")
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
        return reply.status(404).send(failure(request.id, "NOT_FOUND", "Route introuvable"))
      }
      for (const file of candidates(request.url)) {
        if (await isFile(file)) return reply.sendFile(file)
      }
      return reply.status(404).sendFile("404.html")
    })
  },
  { name: "frontend" },
)
