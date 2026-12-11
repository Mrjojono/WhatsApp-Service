/**
 * Journal d'audit : trace des actions sensibles (creation/revocation de cles, sessions
 * deliees, tenants suspendus, webhooks modifies...). Ne contient jamais de secret ni de
 * contenu de message : seulement qui, quoi, sur quelle ressource, quand et d'ou.
 */
import type { FastifyRequest } from "fastify"
import { logger } from "../../infra/logger.js"
import { Prisma, prisma } from "../../infra/prisma.js"

const log = logger.child({ module: "audit" })

export interface AuditEntry {
  action: string
  targetType?: string
  targetId?: string | null
  /** Tenant concerne (par defaut : celui de la requete) */
  tenantId?: string | null
  metadata?: Record<string, unknown>
}

export async function audit(request: FastifyRequest, entry: AuditEntry) {
  const auth = request.auth
  await prisma.auditLog
    .create({
      data: {
        tenantId: entry.tenantId === undefined ? (auth?.tenantId ?? null) : entry.tenantId,
        actorType: auth?.isAdmin ? "admin" : auth?.apiKeyId ? "api_key" : "system",
        actorId: auth?.apiKeyId ?? null,
        action: entry.action,
        targetType: entry.targetType ?? null,
        targetId: entry.targetId ?? null,
        metadata: (entry.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
        ip: request.ip,
        requestId: request.id,
      },
    })
    .catch((err: Error) => log.error({ err: err.message, action: entry.action }, "Echec ecriture audit"))
}

export const auditService = {
  async list(opts: { tenantId?: string; action?: string; page: number; limit: number }) {
    const where: Prisma.AuditLogWhereInput = {
      ...(opts.tenantId ? { tenantId: opts.tenantId } : {}),
      ...(opts.action ? { action: { startsWith: opts.action } } : {}),
    }
    const [rows, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { tenant: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        skip: (opts.page - 1) * opts.limit,
        take: opts.limit,
      }),
      prisma.auditLog.count({ where }),
    ])
    return {
      items: rows.map(({ tenant, ...r }) => ({ ...r, tenantName: tenant?.name ?? null })),
      total,
    }
  },
}
