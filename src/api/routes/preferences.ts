import type { FastifyInstance } from "fastify"
import { prisma } from "../../lib/prisma.js"

export default async function preferenceRoutes(app: FastifyInstance) {
  // ─── Lire les préférences d'une entité ─────────────────────
  app.get<{ Params: { entityType: string; entityId: string } }>(
    "/api/v1/preferences/:entityType/:entityId",
    async (request, reply) => {
      let { tenantId: authTenantId } = request
      const { entityType, entityId } = request.params
      const isAdmin = request.isAdmin

      // __current__  = le tenant connecté
      const resolvedId = entityId === "__current__" ? authTenantId! : entityId

      if (!isAdmin && entityType === "tenant" && resolvedId !== authTenantId) {
        return reply.status(403).send({ error: "Accès refusé" })
      }

      if (!["tenant", "session", "global"].includes(entityType)) {
        return reply.status(400).send({
          error: "entityType invalide. Valides: tenant, session, global",
        })
      }

      const prefs = await prisma.preference.findMany({
        where: { entityType, entityId: resolvedId },
        select: { key: true, value: true, updatedAt: true },
      })

      // Formater en objet clé → valeur
      const result: Record<string, unknown> = {}
      for (const p of prefs) {
        result[p.key] = p.value
      }

      return result
    },
  )

  // ─── Mettre à jour (upsert) une préférence ─────────────────
  app.patch<{
    Params: { entityType: string; entityId: string }
    Body: { key: string; value: unknown }
  }>("/api/v1/preferences/:entityType/:entityId", async (request, reply) => {
    let { tenantId: authTenantId } = request
    const { entityType, entityId } = request.params
    const { key, value } = request.body
    const isAdmin = request.isAdmin

    const resolvedId = entityId === "__current__" ? authTenantId! : entityId

    if (!isAdmin && entityType === "tenant" && resolvedId !== authTenantId) {
      return reply.status(403).send({ error: "Accès refusé" })
    }

    if (!["tenant", "session", "global"].includes(entityType)) {
      return reply.status(400).send({
        error: "entityType invalide. Valides: tenant, session, global",
      })
    }

    if (!key) {
      return reply.status(400).send({ error: "Le champ 'key' est requis" })
    }

    const pref = await prisma.preference.upsert({
      where: {
        entityType_entityId_key: { entityType, entityId: resolvedId, key },
      },
      update: { value: value as any },
      create: {
        entityType,
        entityId: resolvedId,
        key,
        value: value as any,
      },
    })

    return { success: true, preference: { key: pref.key, value: pref.value } }
  })
}
