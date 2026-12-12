import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { hmacSha256 } from "../../src/common/crypto.js"
import type { DomainEvent } from "../../src/infra/events.js"
import { prisma } from "../../src/infra/prisma.js"
import { webhookDelivery } from "../../src/modules/webhooks/webhook-delivery.js"
import { messageProcessor } from "../../src/modules/messages/message-processor.js"
import { sessionManager } from "../../src/modules/whatsapp/session-manager.js"
import { ADMIN, createTenant, data, fakeConnectedSession, getApp, mockWhatsApp, resetDb } from "./helpers.js"

let server: Server
let receiverUrl: string
const received: Array<{ headers: Record<string, string | string[] | undefined>; body: string }> = []
let failNext = 0

const evt = (type: string, tenantId: string, payload: Record<string, unknown>): DomainEvent =>
  ({ id: "evt_1", type, tenantId, createdAt: new Date().toISOString(), data: payload }) as DomainEvent

beforeAll(async () => {
  server = createServer((req, res) => {
    let body = ""
    req.on("data", (c) => (body += c))
    req.on("end", () => {
      received.push({ headers: req.headers, body })
      if (failNext > 0) {
        failNext--
        res.writeHead(500).end("boom")
      } else res.writeHead(200).end("ok")
    })
  })
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r))
  receiverUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/hook`
})
afterAll(async () => {
  server.close()
  await (await getApp()).close()
})
beforeEach(async () => {
  await resetDb()
  mockWhatsApp()
  received.length = 0
  failNext = 0
})

describe("webhooks", () => {
  it("creation, test signe, journal des livraisons", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    const created = await app.inject({ method: "POST", url: "/api/v1/webhooks", headers, payload: { url: receiverUrl, events: ["*"] } })
    expect(created.statusCode).toBe(201)
    const { id, secret } = data(created)
    expect(secret).toMatch(/^whsec_/)

    const test = await app.inject({ method: "POST", url: `/api/v1/webhooks/${id}/test`, headers })
    expect(data(test)).toMatchObject({ success: true, status: 200 })

    // Signature v1 = HMAC(secret, "timestamp.corps"), timestamp recent
    const req = received[0]
    const ts = Number(req.headers["x-webhook-timestamp"])
    expect(Math.abs(Date.now() / 1000 - ts)).toBeLessThan(10)
    expect(req.headers["x-webhook-event"]).toBe("webhook.test")
    expect(req.headers["x-webhook-signature"]).toBe(`v1=${hmacSha256(secret, `${ts}.${req.body}`)}`)
    const body = JSON.parse(req.body)
    expect(req.headers["x-webhook-id"]).toBe(body.id)
    expect(body).toMatchObject({ type: "webhook.test", data: { webhookId: id } })

    const log = await app.inject({ url: `/api/v1/webhooks/${id}/deliveries`, headers })
    expect(data(log)[0]).toMatchObject({ status: "success", attempts: 1, responseCode: 200 })
  })

  it("dispatch : seuls les webhooks actifs abonnes a l'evenement recoivent", async () => {
    const { tenant } = await createTenant("A")
    const other = await createTenant("B")
    const hook = await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["message.received"], secret: "s" } })
    await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["message.status"], secret: "s" } })
    await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["*"], secret: "s", active: false } })
    await prisma.webhook.create({ data: { tenantId: other.tenant.id, url: receiverUrl, events: ["*"], secret: "s" } })

    await webhookDelivery.dispatch(evt("message.received", tenant.id, { id: "msg_1", chatId: "22890000001", body: "Bonjour" }))
    const deliveries = await prisma.webhookDelivery.findMany()
    expect(deliveries).toHaveLength(1)
    expect(deliveries[0]).toMatchObject({ webhookId: hook.id, eventId: "evt_1" })
    expect(deliveries[0].payload).toMatchObject({
      id: "evt_1",
      type: "message.received",
      tenantId: tenant.id,
      data: { messageId: "msg_1", from: "22890000001", text: "Bonjour" },
    })
  })

  it("echec : reessai puis statut failed ; relivraison manuelle", async () => {
    const app = await getApp()
    const { tenant, headers } = await createTenant("A")
    const hook = await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["*"], secret: "s" } })
    const d = await webhookDelivery.createDelivery(hook.id, evt("message.status", tenant.id, {}))

    failNext = 2
    await expect(webhookDelivery.deliver(d.id, { final: false })).rejects.toThrow("HTTP 500")
    expect((await prisma.webhookDelivery.findUniqueOrThrow({ where: { id: d.id } })).status).toBe("pending")
    await webhookDelivery.deliver(d.id, { final: true })
    expect(await prisma.webhookDelivery.findUniqueOrThrow({ where: { id: d.id } })).toMatchObject({ status: "failed", attempts: 2, responseCode: 500 })

    const redeliver = await app.inject({ method: "POST", url: `/api/v1/webhooks/deliveries/${d.id}/redeliver`, headers })
    expect(redeliver.statusCode).toBe(200)
    // Meme identifiant d'evenement a chaque tentative (deduplication cote recepteur)
    expect(new Set(received.map((r) => r.headers["x-webhook-id"]))).toEqual(new Set(["evt_1"]))
  })

  it("rotation du secret et desactivation", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    const { id, secret } = data(await app.inject({ method: "POST", url: "/api/v1/webhooks", headers, payload: { url: receiverUrl } }))
    const rotated = data(await app.inject({ method: "POST", url: `/api/v1/webhooks/${id}/rotate-secret`, headers }))
    expect(rotated.secret).not.toBe(secret)
    const patched = await app.inject({ method: "PATCH", url: `/api/v1/webhooks/${id}`, headers, payload: { active: false } })
    expect(data(patched).active).toBe(false)
  })

  it("bus -> webhook de bout en bout", async () => {
    const { tenant } = await createTenant("A")
    await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["session.connected"], secret: "s" } })
    await webhookDelivery.dispatch(evt("session.connected", tenant.id, { status: "connected" }))
    const d = await prisma.webhookDelivery.findFirstOrThrow()
    await webhookDelivery.deliver(d.id, { final: true })
    expect(JSON.parse(received[0].body)).toMatchObject({ type: "session.connected", data: { status: "connected" } })
  })
})

describe("contacts", () => {
  it("upsert par numero, tags normalises, recherche, import CSV", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    const c1 = await app.inject({ method: "POST", url: "/api/v1/contacts", headers, payload: { name: "Ama", phone: "+228 90 00 00 01", tags: ["VIP", "vip "] } })
    expect(data(c1)).toMatchObject({ phone: "22890000001", tags: ["vip"] })
    const c2 = await app.inject({ method: "POST", url: "/api/v1/contacts", headers, payload: { name: "Ama K.", phone: "22890000001" } })
    expect(data(c2).id).toBe(data(c1).id)

    const imp = await app.inject({
      method: "POST",
      url: "/api/v1/contacts/import",
      headers,
      payload: { csv: "name,phone,tags\nKofi,22890000002,client\nYao,22890000001,\nx,y" },
    })
    expect(data(imp)).toMatchObject({ created: 1, updated: 1 })
    expect(data(imp).errors).toHaveLength(1)

    const search = await app.inject({ url: "/api/v1/contacts?q=kof", headers })
    expect(data(search).map((c: { name: string }) => c.name)).toEqual(["Kofi"])
    const tags = await app.inject({ url: "/api/v1/contacts/tags", headers })
    expect(data(tags)).toEqual([{ tag: "client", count: 1 }])
  })
})

describe("administration", () => {
  it("tenants : creation, doublon, suspension (arrete les sessions), suppression", async () => {
    const app = await getApp()
    const created = await app.inject({ method: "POST", url: "/api/admin/tenants", headers: ADMIN, payload: { name: "Beta", maxSessions: 2 } })
    expect(created.statusCode).toBe(201)
    const id = data(created).id
    expect((await app.inject({ method: "POST", url: "/api/admin/tenants", headers: ADMIN, payload: { name: "Beta" } })).statusCode).toBe(409)

    const sessionId = await fakeConnectedSession(id)
    const suspended = await app.inject({ method: "PATCH", url: `/api/admin/tenants/${id}`, headers: ADMIN, payload: { status: "suspended" } })
    expect(data(suspended).status).toBe("suspended")
    expect(await prisma.waSession.findUniqueOrThrow({ where: { id: sessionId } })).toMatchObject({ desiredState: "stopped" })

    const list = data(await app.inject({ url: "/api/admin/tenants", headers: ADMIN }))
    expect(list.find((t: { id: string }) => t.id === id).counts.sessions).toBe(1)

    expect((await app.inject({ method: "DELETE", url: `/api/admin/tenants/${id}`, headers: ADMIN })).statusCode).toBe(200)
    expect(await prisma.tenant.findUnique({ where: { id } })).toBeNull()

    // Actions sensibles journalisees
    const audit = data(await app.inject({ url: "/api/admin/audit-logs", headers: ADMIN }))
    expect(audit.map((a: { action: string }) => a.action)).toEqual(["tenant.delete", "tenant.suspend", "tenant.create"])
    expect(audit[0]).toMatchObject({ actorType: "admin", targetId: id })
  })

  it("cles API : self-service, revocation, interdiction de revoquer sa propre cle", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    const me = data(await app.inject({ url: "/api/v1/me", headers }))

    const created = await app.inject({ method: "POST", url: "/api/v1/api-keys", headers, payload: { label: "CI" } })
    expect(data(created).secret).toMatch(/^sk_live_/)
    const newKey = data(created).secret

    const self = await app.inject({ method: "PATCH", url: `/api/v1/api-keys/${me.apiKeyId}`, headers, payload: { active: false } })
    expect(self.statusCode).toBe(400)

    await app.inject({ method: "PATCH", url: `/api/v1/api-keys/${data(created).id}`, headers, payload: { active: false } })
    expect((await app.inject({ url: "/api/v1/me", headers: { "x-api-key": newKey } })).statusCode).toBe(401)

    const listed = data(await app.inject({ url: "/api/v1/api-keys", headers }))
    expect(listed).toHaveLength(2)
    expect(JSON.stringify(listed)).not.toContain("keyHash")

    const audit = data(await app.inject({ url: "/api/v1/audit-logs", headers }))
    expect(audit.map((a: { action: string }) => a.action)).toEqual(["api_key.revoke", "api_key.create"])
    expect(audit[0]).toMatchObject({ actorType: "api_key", actorId: me.apiKeyId })
  })
})

describe("consommation et metriques", () => {
  it("GET /usage : compteurs alimentes par le traitement des messages", async () => {
    const app = await getApp()
    mockWhatsApp()
    const { tenant, headers } = await createTenant("A")
    const sessionId = await fakeConnectedSession(tenant.id)
    const job = (attemptsMade: number) => ({ attemptsMade, opts: { attempts: 3 } })

    const send = async () =>
      data(await app.inject({ method: "POST", url: "/api/v1/messages", headers, payload: { to: "22890000001", text: "Bonjour" } })).id
    await messageProcessor.processSend(await send(), job(0))
    vi.spyOn(sessionManager, "sendContent").mockRejectedValueOnce(new Error("socket ferme"))
    await messageProcessor.processSend(await send(), job(2)) // derniere tentative : echec definitif
    await messageProcessor.handleIncoming({
      sessionId,
      tenantId: tenant.id,
      message: { key: { id: "IN_USAGE", remoteJid: "22890000001@s.whatsapp.net", fromMe: false }, message: { conversation: "Salut" } } as never,
    })

    const usage = data(await app.inject({ url: "/api/v1/usage", headers }))
    expect(usage.totals).toMatchObject({ messagesSent: 1, messagesReceived: 1, messagesFailed: 1 })
    expect(usage.daily).toHaveLength(1)
    expect(usage.limits.sessions).toMatchObject({ used: 1, max: 5 })

    const stats = data(await app.inject({ url: "/api/v1/stats?days=7", headers }))
    expect(stats.daily).toHaveLength(7)
    expect(stats.daily.at(-1)).toMatchObject({ outgoing: 1, incoming: 1 })
    expect(stats.kpis).toMatchObject({ sent: 1, failed: 1, received: 1, successRate: 50 })
    expect(stats.kpis.avgProcessingMs).toBeGreaterThanOrEqual(0)
  })

  it("GET /metrics protege par jeton, format Prometheus", async () => {
    const app = await getApp()
    expect((await app.inject({ url: "/metrics" })).statusCode).toBe(401)
    const res = await app.inject({ url: "/metrics", headers: { authorization: `Bearer ${ADMIN["x-api-key"]}` } })
    expect(res.statusCode).toBe(200)
    expect(res.body).toContain("wsvc_sessions_connected")
    expect(res.body).toContain("wsvc_queue_jobs")
  })
})
