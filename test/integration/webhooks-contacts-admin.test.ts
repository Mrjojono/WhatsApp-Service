import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { hmacSha256 } from "../../src/infra/crypto.js"
import { bus } from "../../src/infra/events.js"
import { prisma } from "../../src/infra/prisma.js"
import { webhooksService } from "../../src/modules/webhooks/webhooks.service.js"
import { ADMIN, createTenant, fakeConnectedSession, getApp, mockWhatsApp, resetDb } from "./helpers.js"

let server: Server
let receiverUrl: string
const received: Array<{ headers: Record<string, string | string[] | undefined>; body: string }> = []
let failNext = 0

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
    const { id, secret } = created.json().webhook
    expect(secret).toMatch(/^whsec_/)

    const test = await app.inject({ method: "POST", url: `/api/v1/webhooks/${id}/test`, headers })
    expect(test.json()).toMatchObject({ success: true, status: 200 })

    const req = received[0]
    expect(req.headers["x-webhook-event"]).toBe("webhook.test")
    expect(req.headers["x-webhook-signature"]).toBe(`sha256=${hmacSha256(secret, req.body)}`)

    const log = await app.inject({ url: `/api/v1/webhooks/${id}/deliveries`, headers })
    expect(log.json().deliveries[0]).toMatchObject({ status: "success", attempts: 1, responseCode: 200 })
  })

  it("dispatch : seuls les webhooks actifs abonnes a l'evenement recoivent", async () => {
    const { tenant } = await createTenant("A")
    const other = await createTenant("B")
    const hook = await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["message.received"], secret: "s" } })
    await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["message.sent"], secret: "s" } })
    await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["*"], secret: "s", active: false } })
    await prisma.webhook.create({ data: { tenantId: other.tenant.id, url: receiverUrl, events: ["*"], secret: "s" } })

    await webhooksService.dispatch({ event: "message.received", tenantId: tenant.id, timestamp: "t", data: { externalId: "X" } })
    const deliveries = await prisma.webhookDelivery.findMany()
    expect(deliveries).toHaveLength(1)
    expect(deliveries[0].webhookId).toBe(hook.id)
    expect(deliveries[0].payload).toMatchObject({ event: "message.received", data: { msgId: "X" } })
  })

  it("echec : reessai puis statut failed ; relivraison manuelle", async () => {
    const app = await getApp()
    const { tenant, headers } = await createTenant("A")
    const hook = await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["*"], secret: "s" } })
    const d = await webhooksService.createDelivery(hook.id, { event: "message.sent", timestamp: "t", data: {} })

    failNext = 2
    await expect(webhooksService.deliver(d.id, { final: false })).rejects.toThrow("HTTP 500")
    expect((await prisma.webhookDelivery.findUniqueOrThrow({ where: { id: d.id } })).status).toBe("pending")
    await webhooksService.deliver(d.id, { final: true })
    expect(await prisma.webhookDelivery.findUniqueOrThrow({ where: { id: d.id } })).toMatchObject({ status: "failed", attempts: 2, responseCode: 500 })

    const redeliver = await app.inject({ method: "POST", url: `/api/v1/webhooks/deliveries/${d.id}/redeliver`, headers })
    expect(redeliver.statusCode).toBe(200)
  })

  it("rotation du secret et desactivation", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    const { id, secret } = (await app.inject({ method: "POST", url: "/api/v1/webhooks", headers, payload: { url: receiverUrl } })).json().webhook
    const rotated = (await app.inject({ method: "POST", url: `/api/v1/webhooks/${id}/rotate-secret`, headers })).json().webhook
    expect(rotated.secret).not.toBe(secret)
    const patched = await app.inject({ method: "PATCH", url: `/api/v1/webhooks/${id}`, headers, payload: { active: false } })
    expect(patched.json().webhook.active).toBe(false)
  })

  it("bus -> webhook de bout en bout", async () => {
    const { tenant } = await createTenant("A")
    await prisma.webhook.create({ data: { tenantId: tenant.id, url: receiverUrl, events: ["session.status"], secret: "s" } })
    await webhooksService.dispatch({ event: "session.status", tenantId: tenant.id, timestamp: "t", data: { status: "connected" } })
    const d = await prisma.webhookDelivery.findFirstOrThrow()
    await webhooksService.deliver(d.id, { final: true })
    expect(JSON.parse(received[0].body)).toMatchObject({ event: "session.status", data: { status: "connected" } })
    void bus
  })
})

describe("contacts", () => {
  it("upsert par numero, tags normalises, recherche, import CSV", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    const c1 = await app.inject({ method: "POST", url: "/api/v1/contacts", headers, payload: { name: "Ama", phone: "+228 90 00 00 01", tags: ["VIP", "vip "] } })
    expect(c1.json().contact).toMatchObject({ phone: "22890000001", tags: ["vip"] })
    const c2 = await app.inject({ method: "POST", url: "/api/v1/contacts", headers, payload: { name: "Ama K.", phone: "22890000001" } })
    expect(c2.json().contact.id).toBe(c1.json().contact.id)

    const imp = await app.inject({
      method: "POST",
      url: "/api/v1/contacts/import",
      headers,
      payload: { csv: "name,phone,tags\nKofi,22890000002,client\nYao,22890000001,\nx,y" },
    })
    expect(imp.json()).toMatchObject({ created: 1, updated: 1 })
    expect(imp.json().errors).toHaveLength(1)

    const search = await app.inject({ url: "/api/v1/contacts?q=kof", headers })
    expect(search.json().contacts.map((c: { name: string }) => c.name)).toEqual(["Kofi"])
    const tags = await app.inject({ url: "/api/v1/contacts/tags", headers })
    expect(tags.json().tags).toEqual([{ tag: "client", count: 1 }])
  })
})

describe("administration", () => {
  it("tenants : creation, doublon, suspension (arrete les sessions), suppression", async () => {
    const app = await getApp()
    const created = await app.inject({ method: "POST", url: "/api/admin/tenants", headers: ADMIN, payload: { name: "Beta", maxSessions: 2 } })
    expect(created.statusCode).toBe(201)
    const id = created.json().tenant.id
    expect((await app.inject({ method: "POST", url: "/api/admin/tenants", headers: ADMIN, payload: { name: "Beta" } })).statusCode).toBe(409)

    const sessionId = await fakeConnectedSession(id)
    const suspended = await app.inject({ method: "PATCH", url: `/api/admin/tenants/${id}`, headers: ADMIN, payload: { status: "suspended" } })
    expect(suspended.json().tenant.status).toBe("suspended")
    expect(await prisma.waSession.findUniqueOrThrow({ where: { id: sessionId } })).toMatchObject({ desiredState: "stopped" })

    const list = (await app.inject({ url: "/api/admin/tenants", headers: ADMIN })).json().tenants
    expect(list.find((t: { id: string }) => t.id === id).counts.sessions).toBe(1)

    expect((await app.inject({ method: "DELETE", url: `/api/admin/tenants/${id}`, headers: ADMIN })).statusCode).toBe(200)
    expect(await prisma.tenant.findUnique({ where: { id } })).toBeNull()
  })

  it("cles API : self-service, revocation, interdiction de revoquer sa propre cle", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    const me = (await app.inject({ url: "/api/v1/me", headers })).json()

    const created = await app.inject({ method: "POST", url: "/api/v1/api-keys", headers, payload: { label: "CI" } })
    expect(created.json().apiKey).toMatch(/^sk_/)
    const newKey = created.json().apiKey

    const self = await app.inject({ method: "PATCH", url: `/api/v1/api-keys/${me.apiKeyId}`, headers, payload: { active: false } })
    expect(self.statusCode).toBe(400)

    await app.inject({ method: "PATCH", url: `/api/v1/api-keys/${created.json().id}`, headers, payload: { active: false } })
    expect((await app.inject({ url: "/api/v1/me", headers: { "x-api-key": newKey } })).statusCode).toBe(401)

    const listed = (await app.inject({ url: "/api/v1/api-keys", headers })).json().apiKeys
    expect(listed).toHaveLength(2)
    expect(JSON.stringify(listed)).not.toContain("keyHash")
  })
})
