import { vi } from "vitest"
import type { FastifyInstance } from "fastify"
import { buildApp } from "../../src/app.js"
import { prisma } from "../../src/infra/prisma.js"
import { apiKeysService } from "../../src/modules/api-keys/api-keys.service.js"
import { sendQueue } from "../../src/modules/messages/send.queue.js"
import { deliveryQueue } from "../../src/modules/webhooks/webhook-delivery.js"
import { sessionManager } from "../../src/modules/whatsapp/session-manager.js"

export const ADMIN = { "x-api-key": "test-admin-key-0123456789" }

let app: FastifyInstance | null = null
export async function getApp() {
  if (!app) {
    app = (await buildApp()) as unknown as FastifyInstance
    await app.ready()
  }
  return app
}

export async function resetDb() {
  await prisma.$executeRawUnsafe(
    `TRUNCATE "AuditLog", "Conversation", "UsageDaily", "SessionEvent", "WebhookDelivery", "Webhook", "Message", "Media", "Contact", "WaAuthKey", "WaSession", "ApiKey", "Tenant" CASCADE`,
  )
  await sendQueue.obliterate({ force: true })
  await deliveryQueue.obliterate({ force: true })
}

export async function createTenant(name: string) {
  const tenant = await prisma.tenant.create({ data: { name } })
  const { apiKey } = await apiKeysService.create(tenant.id, "test")
  return { tenant, headers: { "x-api-key": apiKey } }
}

/** Cree une session en base et simule qu'elle est connectee (sans WhatsApp). */
export async function fakeConnectedSession(tenantId: string, id = `ws_${tenantId.slice(-6)}`) {
  await prisma.waSession.create({ data: { id, tenantId, status: "connected", phoneNumber: "22800000000" } })
  connected.add(id)
  owner.set(id, tenantId)
  return id
}

const connected = new Set<string>()
const owner = new Map<string, string>()
export const sent: Array<{ sessionId: string; jid: string; content: unknown }> = []

/** Remplace l'envoi reel par une capture. */
export function mockWhatsApp() {
  connected.clear()
  owner.clear()
  sent.length = 0
  vi.spyOn(sessionManager, "isConnected").mockImplementation((id) => connected.has(id))
  vi.spyOn(sessionManager, "connectedFor").mockImplementation((tenantId) =>
    [...connected].filter((id) => owner.get(id) === tenantId),
  )
  vi.spyOn(sessionManager, "sendContent").mockImplementation(async (sessionId, jid, content) => {
    sent.push({ sessionId, jid, content })
    return `WA_${sent.length}`
  })
  vi.spyOn(sessionManager, "sendInteractive").mockImplementation(async (sessionId, jid, text) => {
    sent.push({ sessionId, jid, content: { interactive: text } })
    return { externalId: `WA_${sent.length}`, mode: "native_flow" as const }
  })
  return { connected, sent }
}

type Injected = { json: () => any }
/** Contenu `data` d'une reponse { success: true, data } */
export const data = (res: Injected) => res.json().data
/** Erreur d'une reponse { success: false, error } */
export const err = (res: Injected) => res.json().error
