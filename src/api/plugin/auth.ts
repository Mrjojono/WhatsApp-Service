import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import fp from "fastify-plugin"
import bcrypt from "bcryptjs"
import { prisma } from "../../lib/prisma.js"
import pino from "pino"

const logger = pino({ name: "auth" })

declare module "fastify" {
  interface FastifyRequest {
    tenantId?: string
    isAdmin?: boolean
  }
}

async function authPlugin(fastify: FastifyInstance) {
  fastify.decorateRequest("tenantId", undefined)
  fastify.decorateRequest("isAdmin", undefined)

  fastify.addHook(
    "onRequest",
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (!request.url.startsWith("/api/")) return

      const apiKey = request.headers["x-api-key"] as string | undefined
      if (!apiKey) {
        return reply.status(401).send({ error: "En-tete X-API-Key requis" })
      }

      // Cle admin globale
      if (process.env.ADMIN_KEY && apiKey === process.env.ADMIN_KEY) {
        request.isAdmin = true
        const adminTenant = await prisma.tenant.upsert({
          where: { name: "__admin__" },
          create: { name: "__admin__" },
          update: {},
        })
        request.tenantId = adminTenant.id
        return
      }

      // Lookup rapide par prefixe (8 premiers caracteres)
      // Fallback : si aucun resultat avec prefixe, scanner toutes les cles
      // (compatibilite ascendante avec les cles creees avant l'ajout de keyPrefix)
      const prefix = apiKey.slice(0, 8)
      let candidates = await prisma.apiKey.findMany({
        where: { active: true, keyPrefix: prefix },
        include: { tenant: true },
      })

      if (candidates.length === 0) {
        candidates = await prisma.apiKey.findMany({
          where: { active: true },
          include: { tenant: true },
        })
      }

      let match: (typeof candidates)[number] | null = null
      for (const candidate of candidates) {
        if (await bcrypt.compare(apiKey, candidate.keyHash)) {
          match = candidate
          break
        }
      }

      if (!match) {
        return reply.status(401).send({ error: "Cle API invalide" })
      }

      if (match.tenant.status !== "active") {
        return reply.status(403).send({ error: "Compte suspendu" })
      }

      if (match.expiresAt && match.expiresAt < new Date()) {
        return reply.status(401).send({ error: "Cle API expiree" })
      }

      request.tenantId = match.tenantId

      prisma.apiKey
        .update({
          where: { id: match.id },
          data: { lastUsed: new Date() },
        })
        .catch((err: Error) =>
          logger.warn({ err: err.message, keyId: match!.id }, "Echec mise a jour lastUsed"),
        )
    },
  )
}

export default fp(authPlugin, { name: "auth" })
