/** Acces base des webhooks et de leurs livraisons. */
import { prisma, type Prisma } from "../../infra/prisma.js"

export interface WebhookData {
  url?: string
  events?: string[]
  description?: string | null
  active?: boolean
  secret?: string
}

export interface AttemptResult {
  status: "pending" | "success" | "failed"
  responseCode: number | null
  lastError: string | null
  durationMs: number
}

export const webhooksRepository = {
  // ─── Abonnements ───────────────────────────────────────────────

  list(tenantId: string) {
    return prisma.webhook.findMany({ where: { tenantId }, orderBy: { createdAt: "desc" } })
  },

  findOwned(tenantId: string, id: string) {
    return prisma.webhook.findFirst({ where: { id, tenantId } })
  },

  create(tenantId: string, data: WebhookData & { url: string; events: string[]; secret: string }) {
    return prisma.webhook.create({ data: { tenantId, ...data } })
  },

  update(id: string, data: WebhookData) {
    return prisma.webhook.update({ where: { id }, data })
  },

  delete(id: string) {
    return prisma.webhook.delete({ where: { id } })
  },

  /** Webhooks actifs abonnes a un type d'evenement (ou a "*"). */
  findSubscribers(tenantId: string, eventType: string) {
    return prisma.webhook.findMany({ where: { tenantId, active: true, events: { hasSome: [eventType, "*"] } }, select: { id: true } })
  },

  // ─── Livraisons ────────────────────────────────────────────────

  /** Nombre de livraisons par webhook et par statut depuis `since`. */
  deliveryCounts(webhookIds: string[], since: Date) {
    return prisma.webhookDelivery.groupBy({
      by: ["webhookId", "status"],
      where: { webhookId: { in: webhookIds }, createdAt: { gte: since } },
      _count: { _all: true },
    })
  },

  listDeliveries(webhookId: string, opts: { status?: string; limit: number }) {
    return prisma.webhookDelivery.findMany({
      where: { webhookId, ...(opts.status ? { status: opts.status } : {}) },
      orderBy: { createdAt: "desc" },
      take: opts.limit,
    })
  },

  findDeliveryOwned(tenantId: string, id: string) {
    return prisma.webhookDelivery.findFirst({ where: { id, webhook: { tenantId } }, select: { id: true } })
  },

  findDeliveryWithWebhook(id: string) {
    return prisma.webhookDelivery.findUnique({ where: { id }, include: { webhook: true } })
  },

  createDelivery(data: { webhookId: string; eventId: string; event: string; payload: Prisma.InputJsonValue }) {
    return prisma.webhookDelivery.create({ data })
  },

  markPending(id: string) {
    return prisma.webhookDelivery.update({ where: { id }, data: { status: "pending" } })
  },

  recordAttempt(id: string, result: AttemptResult) {
    return prisma.webhookDelivery.update({
      where: { id },
      data: { ...result, attempts: { increment: 1 }, deliveredAt: result.status === "success" ? new Date() : null },
    })
  },

  /** Livraisons en echec definitif depuis `since` (toute la plateforme si tenantId = null). */
  countFailedSince(since: Date, tenantId: string | null = null) {
    return prisma.webhookDelivery.count({
      where: { status: "failed", createdAt: { gte: since }, ...(tenantId ? { webhook: { tenantId } } : {}) },
    })
  },
}

export type WebhookRow = NonNullable<Awaited<ReturnType<typeof webhooksRepository.findOwned>>>
