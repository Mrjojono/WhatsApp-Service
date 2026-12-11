/**
 * Webhooks : abonnement aux evenements du bus, livraison fiable via BullMQ
 * (reessais exponentiels) et journal des livraisons consultable.
 *
 * Corps : { id: "evt_...", type, createdAt, tenantId, data } (meme format que le flux SSE).
 *
 * En-tetes :
 *   X-Webhook-Id         identifiant de l'evenement (identique a chaque tentative : deduplication)
 *   X-Webhook-Timestamp  secondes Unix au moment de l'envoi
 *   X-Webhook-Signature  "v1=" + HMAC_SHA256(secret, `${timestamp}.${corps brut}`)
 * Le recepteur recalcule la signature et refuse un timestamp trop ancien (ex. > 5 min) :
 * une requete interceptee ne peut donc pas etre rejouee plus tard.
 */
import { Queue, Worker } from "bullmq"
import { env } from "../../config/env.js"
import { hmacSha256, randomToken } from "../../infra/crypto.js"
import { notFound } from "../../infra/errors.js"
import { bus, EVENT_TYPES, type DomainEvent } from "../../infra/events.js"
import { logger } from "../../infra/logger.js"
import { assertPublicUrl } from "../../infra/net.js"
import { Prisma, prisma } from "../../infra/prisma.js"
import { redisConnection } from "../../infra/redis.js"

const log = logger.child({ module: "webhooks" })
const QUEUE = "webhook-deliveries"

export const deliveryQueue = new Queue<{ deliveryId: string }>(QUEUE, {
  connection: redisConnection(),
  defaultJobOptions: {
    attempts: env.WEBHOOK_MAX_ATTEMPTS,
    backoff: { type: "exponential", delay: 5000 }, // 5s, 10s, 20s, 40s...
    removeOnComplete: { age: 24 * 3600 },
    removeOnFail: { age: 7 * 24 * 3600 },
  },
})

type WebhookRow = Awaited<ReturnType<typeof prisma.webhook.findFirstOrThrow>>

export function serializeWebhook(w: WebhookRow, withSecret = false) {
  return {
    id: w.id,
    url: w.url,
    description: w.description,
    events: w.events,
    active: w.active,
    ...(withSecret ? { secret: w.secret } : {}),
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
  }
}

/** Corps envoye : l'evenement du bus, enrichi d'alias pratiques pour message.received. */
export function buildPayload(evt: Pick<DomainEvent, "id" | "type" | "createdAt" | "tenantId" | "data">) {
  const data = { ...evt.data }
  if (evt.type === "message.received" || evt.type === "message.reaction") {
    const payload = (data.payload ?? {}) as Record<string, unknown>
    Object.assign(data, {
      messageId: data.id,
      from: data.chatId,
      text: data.body,
      selectedButtonId: payload.selectedButtonId ?? undefined,
    })
  }
  return { id: evt.id, type: evt.type, createdAt: evt.createdAt, tenantId: evt.tenantId, data }
}

/** Signature v1 : HMAC-SHA256 de "timestamp.corps". */
export function sign(secret: string, timestamp: number, body: string) {
  return `v1=${hmacSha256(secret, `${timestamp}.${body}`)}`
}

async function load(tenantId: string, id: string) {
  const w = await prisma.webhook.findFirst({ where: { id, tenantId } })
  if (!w) throw notFound("Webhook")
  return w
}

export const webhooksService = {
  async list(tenantId: string) {
    const rows = await prisma.webhook.findMany({ where: { tenantId }, orderBy: { createdAt: "desc" } })
    const stats = await prisma.webhookDelivery.groupBy({
      by: ["webhookId", "status"],
      where: { webhookId: { in: rows.map((r) => r.id) }, createdAt: { gte: new Date(Date.now() - 24 * 3600_000) } },
      _count: { _all: true },
    })
    return rows.map((w) => {
      const s = stats.filter((x) => x.webhookId === w.id)
      const count = (status: string) => s.find((x) => x.status === status)?._count._all ?? 0
      return { ...serializeWebhook(w), last24h: { success: count("success"), failed: count("failed"), pending: count("pending") } }
    })
  },

  async get(tenantId: string, id: string) {
    return serializeWebhook(await load(tenantId, id), true)
  },

  async create(tenantId: string, input: { url: string; events: string[]; secret?: string; description?: string }) {
    await assertPublicUrl(input.url)
    const w = await prisma.webhook.create({
      data: {
        tenantId,
        url: input.url,
        events: [...new Set(input.events)],
        description: input.description,
        secret: input.secret ?? `whsec_${randomToken(24)}`,
      },
    })
    return serializeWebhook(w, true)
  },

  async update(tenantId: string, id: string, input: { url?: string; events?: string[]; description?: string | null; active?: boolean }) {
    await load(tenantId, id)
    if (input.url) await assertPublicUrl(input.url)
    const w = await prisma.webhook.update({
      where: { id },
      data: { ...input, events: input.events ? [...new Set(input.events)] : undefined },
    })
    return serializeWebhook(w)
  },

  async rotateSecret(tenantId: string, id: string) {
    await load(tenantId, id)
    const w = await prisma.webhook.update({ where: { id }, data: { secret: `whsec_${randomToken(24)}` } })
    return serializeWebhook(w, true)
  },

  async remove(tenantId: string, id: string) {
    await load(tenantId, id)
    await prisma.webhook.delete({ where: { id } })
  },

  async deliveries(tenantId: string, webhookId: string, opts: { status?: string; limit: number }) {
    await load(tenantId, webhookId)
    const rows = await prisma.webhookDelivery.findMany({
      where: { webhookId, ...(opts.status ? { status: opts.status } : {}) },
      orderBy: { createdAt: "desc" },
      take: opts.limit,
    })
    return rows
  },

  /** Envoi d'un evenement de test, livre immediatement (resultat dans la reponse). */
  async test(tenantId: string, id: string) {
    const w = await load(tenantId, id)
    const delivery = await this.createDelivery(w.id, {
      id: `evt_test_${randomToken(8)}`,
      type: "webhook.test" as DomainEvent["type"],
      createdAt: new Date().toISOString(),
      tenantId,
      data: { message: "Ceci est un evenement de test", webhookId: w.id },
    })
    return this.deliver(delivery.id, { final: true })
  },

  async redeliver(tenantId: string, deliveryId: string) {
    const d = await prisma.webhookDelivery.findFirst({ where: { id: deliveryId, webhook: { tenantId } } })
    if (!d) throw notFound("Livraison")
    await prisma.webhookDelivery.update({ where: { id: d.id }, data: { status: "pending" } })
    await deliveryQueue.remove(d.id).catch(() => 0)
    await deliveryQueue.add("deliver", { deliveryId: d.id }, { jobId: d.id })
    return { id: d.id, status: "pending" }
  },

  async createDelivery(webhookId: string, evt: Pick<DomainEvent, "id" | "type" | "createdAt" | "tenantId" | "data">) {
    return prisma.webhookDelivery.create({
      data: {
        webhookId,
        eventId: evt.id,
        event: evt.type,
        payload: buildPayload(evt) as unknown as Prisma.InputJsonValue,
      },
    })
  },

  /** Evenement du bus -> une livraison par webhook abonne. */
  async dispatch(evt: DomainEvent) {
    const hooks = await prisma.webhook.findMany({
      where: { tenantId: evt.tenantId, active: true, events: { hasSome: [evt.type, "*"] } },
      select: { id: true },
    })
    for (const h of hooks) {
      const d = await this.createDelivery(h.id, evt)
      await deliveryQueue.add("deliver", { deliveryId: d.id }, { jobId: d.id })
    }
  },

  /** Une tentative de livraison. Leve une erreur si elle echoue et qu'il reste des essais. */
  async deliver(deliveryId: string, opts: { final: boolean }) {
    const d = await prisma.webhookDelivery.findUnique({ where: { id: deliveryId }, include: { webhook: true } })
    if (!d) return { success: false, error: "Livraison supprimee" }

    const body = JSON.stringify(d.payload)
    const timestamp = Math.floor(Date.now() / 1000)
    const started = Date.now()
    let responseCode: number | null = null
    let error: string | null = null
    try {
      const url = await assertPublicUrl(d.webhook.url)
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "WhatsApp-Service/2.0",
          "X-Webhook-Id": d.eventId,
          "X-Webhook-Delivery-Id": d.id,
          "X-Webhook-Event": d.event,
          "X-Webhook-Timestamp": String(timestamp),
          "X-Webhook-Signature": sign(d.webhook.secret, timestamp, body),
        },
        body,
        redirect: "manual",
        signal: AbortSignal.timeout(env.WEBHOOK_TIMEOUT_MS),
      })
      responseCode = res.status
      if (!res.ok) error = `HTTP ${res.status} ${res.statusText}`.trim()
    } catch (err) {
      error = (err as Error).message
    }

    const success = error === null
    await prisma.webhookDelivery.update({
      where: { id: d.id },
      data: {
        attempts: { increment: 1 },
        responseCode,
        lastError: error,
        durationMs: Date.now() - started,
        status: success ? "success" : opts.final ? "failed" : "pending",
        deliveredAt: success ? new Date() : null,
      },
    })
    if (!success && !opts.final) throw new Error(error ?? "Echec livraison")
    return { success, status: responseCode, error, durationMs: Date.now() - started }
  },
}

/** Abonne les webhooks au bus et demarre le worker de livraison. */
export function startWebhookDispatcher() {
  const unsubscribe = bus.subscribe((evt) => {
    webhooksService.dispatch(evt).catch((err: Error) => log.error({ err: err.message, event: evt.type }, "Echec dispatch webhook"))
  })

  const worker = new Worker<{ deliveryId: string }>(
    QUEUE,
    async (job) => {
      const final = job.attemptsMade + 1 >= (job.opts.attempts ?? 1)
      return webhooksService.deliver(job.data.deliveryId, { final })
    },
    { connection: redisConnection(), concurrency: 10 },
  )
  worker.on("error", (err) => log.error({ err: err.message }, "Erreur worker webhooks"))

  return {
    worker,
    async close() {
      unsubscribe()
      await worker.close()
    },
  }
}

export const VALID_EVENTS = [...EVENT_TYPES, "*"] as const
