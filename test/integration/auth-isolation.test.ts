import { afterAll, beforeEach, describe, expect, it } from "vitest"
import { prisma } from "../../src/infra/prisma.js"
import { ADMIN, createTenant, data, err, fakeConnectedSession, getApp, mockWhatsApp, resetDb } from "./helpers.js"

beforeEach(async () => {
  await resetDb()
  mockWhatsApp()
})
afterAll(async () => {
  await (await getApp()).close()
})

describe("authentification", () => {
  it("refuse sans cle, avec une cle invalide, expiree ou revoquee", async () => {
    const app = await getApp()
    expect((await app.inject({ url: "/api/v1/me" })).statusCode).toBe(401)
    expect((await app.inject({ url: "/api/v1/me", headers: { "x-api-key": "sk_nope" } })).statusCode).toBe(401)

    const { tenant, headers } = await createTenant("A")
    expect(data(await app.inject({ url: "/api/v1/me", headers })).tenant.id).toBe(tenant.id)

    await prisma.apiKey.updateMany({ where: { tenantId: tenant.id }, data: { expiresAt: new Date(Date.now() - 1000) } })
    expect(err(await app.inject({ url: "/api/v1/me", headers }))).toMatchObject({ code: "API_KEY_EXPIRED", message: "Cle API expiree" })

    await prisma.apiKey.updateMany({ where: { tenantId: tenant.id }, data: { expiresAt: null, active: false } })
    expect((await app.inject({ url: "/api/v1/me", headers })).statusCode).toBe(401)
  })

  it("tenant suspendu => 403", async () => {
    const app = await getApp()
    const { tenant, headers } = await createTenant("A")
    await prisma.tenant.update({ where: { id: tenant.id }, data: { status: "suspended" } })
    expect((await app.inject({ url: "/api/v1/me", headers })).statusCode).toBe(403)
  })

  it("routes admin reservees a la cle admin ; /api/v1/stats accessible a tous", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    expect((await app.inject({ url: "/api/admin/tenants", headers })).statusCode).toBe(403)
    expect((await app.inject({ url: "/api/admin/tenants", headers: ADMIN })).statusCode).toBe(200)
    expect((await app.inject({ url: "/api/v1/stats", headers })).statusCode).toBe(200)
  })

  it("admin peut agir au nom d'un tenant via X-Tenant-Id", async () => {
    const app = await getApp()
    const { tenant } = await createTenant("A")
    const res = await app.inject({ url: "/api/v1/me", headers: { ...ADMIN, "x-tenant-id": tenant.id } })
    expect(data(res)).toMatchObject({ isAdmin: true, tenant: { id: tenant.id } })
  })

  it("cles legacy bcrypt verifiees via le prefixe", async () => {
    const bcrypt = (await import("bcryptjs")).default
    const app = await getApp()
    const { tenant } = await createTenant("A")
    const raw = "sk_legacy0123456789abcdef"
    await prisma.apiKey.create({
      data: { tenantId: tenant.id, label: "old", hashAlgo: "bcrypt", keyHash: await bcrypt.hash(raw, 4), keyPrefix: raw.slice(0, 8) },
    })
    expect((await app.inject({ url: "/api/v1/me", headers: { "x-api-key": raw } })).statusCode).toBe(200)
  })
})

describe("isolation entre tenants", () => {
  it("un tenant ne voit ni ne pilote les sessions d'un autre", async () => {
    const app = await getApp()
    const a = await createTenant("A")
    const b = await createTenant("B")
    const sessionA = await fakeConnectedSession(a.tenant.id)

    const listB = await app.inject({ url: "/api/v1/sessions", headers: b.headers })
    expect(data(listB)).toHaveLength(0)

    for (const req of [
      { method: "GET" as const, url: `/api/v1/sessions/${sessionA}` },
      { method: "GET" as const, url: `/api/v1/sessions/${sessionA}/qr` },
      { method: "GET" as const, url: `/api/v1/sessions/${sessionA}/events` },
      { method: "POST" as const, url: `/api/v1/sessions/${sessionA}/disconnect` },
      { method: "POST" as const, url: `/api/v1/sessions/${sessionA}/stop` },
      { method: "DELETE" as const, url: `/api/v1/sessions/${sessionA}` },
    ]) {
      expect((await app.inject({ ...req, headers: b.headers })).statusCode, req.url).toBe(404)
    }
    expect((await prisma.waSession.findUnique({ where: { id: sessionA } }))?.status).toBe("connected")
  })

  it("un tenant ne peut pas envoyer via la session d'un autre", async () => {
    const app = await getApp()
    const a = await createTenant("A")
    const b = await createTenant("B")
    const sessionA = await fakeConnectedSession(a.tenant.id)

    const res = await app.inject({
      method: "POST",
      url: "/api/v1/messages",
      headers: b.headers,
      payload: { to: "22890123456", text: "hack", sessionId: sessionA },
    })
    expect(res.statusCode).toBe(404)

    const noSession = await app.inject({
      method: "POST",
      url: "/api/v1/messages",
      headers: b.headers,
      payload: { to: "22890123456", text: "x" },
    })
    expect(noSession.statusCode).toBe(409)
    expect(err(noSession).code).toBe("SESSION_NOT_CONNECTED")
  })

  it("preferences / ressources d'un autre tenant introuvables", async () => {
    const app = await getApp()
    const a = await createTenant("A")
    const b = await createTenant("B")
    const contact = await prisma.contact.create({ data: { tenantId: a.tenant.id, name: "x", phone: "22890000001" } })
    const wh = await prisma.webhook.create({ data: { tenantId: a.tenant.id, url: "http://x", events: ["*"], secret: "s" } })
    expect((await app.inject({ method: "DELETE", url: `/api/v1/contacts/${contact.id}`, headers: b.headers })).statusCode).toBe(404)
    expect((await app.inject({ url: `/api/v1/webhooks/${wh.id}`, headers: b.headers })).statusCode).toBe(404)
  })
})

describe("validation", () => {
  it("renvoie les details des champs invalides", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    const res = await app.inject({ method: "POST", url: "/api/v1/webhooks", headers, payload: { url: "pas-une-url", events: ["foo"] } })
    expect(res.statusCode).toBe(400)
    expect(res.json()).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } })
    expect(err(res).details.length).toBeGreaterThan(0)
    expect(err(res).requestId).toMatch(/^req_/)
    expect(res.headers["x-request-id"]).toBe(err(res).requestId)
  })

  it("pagination plafonnee", async () => {
    const app = await getApp()
    const { headers } = await createTenant("A")
    expect((await app.inject({ url: "/api/v1/messages?limit=100000", headers })).statusCode).toBe(400)
  })
})
