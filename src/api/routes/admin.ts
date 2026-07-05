import type { FastifyInstance } from "fastify"
import { randomBytes } from "crypto"
import bcrypt from "bcryptjs"
import { prisma } from "../../lib/prisma.js"
import { SessionModel } from "../../core/session.store.js"

export default async function adminRoutes(app: FastifyInstance) {
  app.addHook("onRequest", async (request, reply) => {
    if (!request.isAdmin) {
      return reply
        .status(403)
        .send({ error: "Acces reserve a l'administrateur" })
    }
  })

  app.post<{ Body: { name: string } }>(
    "/api/admin/tenants",
    async (request, reply) => {
      const { name } = request.body
      if (!name || name.trim().length === 0) {
        return reply
          .status(400)
          .send({ error: "Le champ 'name' est requis" })
      }

      try {
        const tenant = await prisma.tenant.create({
          data: { name: name.trim() },
        })
        return { success: true, tenant }
      } catch (err: any) {
        if (err.code === "P2002") {
          const existing = await prisma.tenant.findUnique({
            where: { name: name.trim() },
          })
          return reply.status(409).send({
            error: `Le tenant "${name}" existe deja`,
            existingTenant: existing
              ? { id: existing.id, name: existing.name, status: existing.status }
              : undefined,
          })
        }
        throw err
      }
    },
  )

  app.get("/api/admin/tenants", async () => {
    const tenants = await prisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
    })
    return { tenants }
  })

  app.post<{ Body: { tenantId: string; label?: string } }>(
    "/api/admin/api-keys",
    async (request, reply) => {
      const { tenantId, label } = request.body
      if (!tenantId) {
        return reply
          .status(400)
          .send({ error: "Le champ 'tenantId' est requis" })
      }

      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      })
      if (!tenant) {
        return reply.status(404).send({
          error: "Tenant introuvable",
          hint: "Creez d'abord un tenant avec POST /api/admin/tenants",
        })
      }

      const rawKey = `sk_${randomBytes(24).toString("hex")}`
      const salt = await bcrypt.genSalt(10)
      const hash = await bcrypt.hash(rawKey, salt)
      const prefix = rawKey.slice(0, 8)

      const apiKey = await prisma.apiKey.create({
        data: {
          keyHash: hash,
          keyPrefix: prefix,
          label: label || "Default",
          tenantId,
        },
      })

      return {
        success: true,
        apiKey: rawKey,
        id: apiKey.id,
        warning:
          "Stockez cette cle en lieu sur. Elle ne sera plus jamais affichee.",
      }
    },
  )

  app.get("/api/admin/api-keys", async () => {
    const keys = await prisma.apiKey.findMany({
      include: { tenant: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    })
    const safe = keys.map((k) => ({
      id: k.id,
      label: k.label,
      tenantId: k.tenantId,
      tenantName: k.tenant.name,
      active: k.active,
      lastUsed: k.lastUsed,
      expiresAt: k.expiresAt,
      createdAt: k.createdAt,
    }))
    return { apiKeys: safe }
  })

  app.get("/api/admin/stats", async () => {
    const [tenants, messages, sessions] = await Promise.all([
      prisma.tenant.count(),
      prisma.messageLog.count(),
      SessionModel.countDocuments({ status: "connected" }),
    ])

    return { tenants, messages, activeSessions: sessions }
  })

  // Stats par tenant (accessible par n'importe quelle cle API)
  app.get("/api/v1/stats", async (request) => {
    const tenantId = request.tenantId!

    const [messages, connectedSessions] = await Promise.all([
      prisma.messageLog.count({ where: { tenantId } }),
      SessionModel.countDocuments({
        tenantId,
        status: "connected",
      }),
    ])

    return { messages, activeSessions: connectedSessions }
  })
}
