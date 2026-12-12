/**
 * Helper des controleurs : enregistre une action d'audit avec le contexte de la requete
 * (auteur, adresse IP, identifiant de requete).
 */
import type { FastifyRequest } from "fastify"
import { auditService } from "./audit.service.js"

export interface AuditEntry {
  action: string
  targetType?: string
  targetId?: string | null
  /** Tenant concerne (par defaut : celui de la requete ; null = plateforme) */
  tenantId?: string | null
  metadata?: Record<string, unknown>
}

export function audit(request: FastifyRequest, entry: AuditEntry) {
  const auth = request.auth
  return auditService.record({
    tenantId: entry.tenantId === undefined ? (auth?.tenantId ?? null) : entry.tenantId,
    actorType: auth?.isAdmin ? "admin" : auth?.apiKeyId ? "api_key" : "system",
    actorId: auth?.apiKeyId ?? null,
    action: entry.action,
    targetType: entry.targetType ?? null,
    targetId: entry.targetId ?? null,
    metadata: entry.metadata,
    ip: request.ip,
    requestId: request.id,
  })
}
