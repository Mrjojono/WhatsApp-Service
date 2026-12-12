import { initAuthCreds } from "baileys"
import { afterAll, beforeEach, describe, expect, it } from "vitest"
import { bus, type DomainEvent } from "../../src/infra/events.js"
import { prisma } from "../../src/infra/prisma.js"
import { usePostgresAuthState } from "../../src/modules/whatsapp/auth-state.js"
import { sessionManager } from "../../src/modules/whatsapp/session-manager.js"
import { createTenant, data, getApp, mockWhatsApp, resetDb } from "./helpers.js"

beforeEach(async () => {
  await resetDb()
  mockWhatsApp()
})
afterAll(async () => {
  await (await getApp()).close()
})

describe("etats de session", () => {
  it("etats normalises, evenements specifiques et historique (sans doublon de reconnexion)", async () => {
    const { tenant, headers } = await createTenant("A")
    const app = await getApp()
    const created = await app.inject({ method: "POST", url: "/api/v1/sessions", headers, payload: { name: "S", connect: false } })
    expect(created.statusCode).toBe(201)
    const id = data(created).id
    expect(data(created)).toMatchObject({ status: "created", desiredState: "stopped" })

    const events: DomainEvent[] = []
    const off = bus.subscribe((e) => events.push(e))
    await sessionManager.persist(id, tenant.id, { status: "qr_required", qrCode: "data:x" })
    await sessionManager.persist(id, tenant.id, { status: "connected", phoneNumber: "22890000000" })
    await sessionManager.persist(id, tenant.id, { status: "reconnecting", lastDisconnectReason: "connectionLost" })
    await sessionManager.persist(id, tenant.id, { status: "reconnecting", lastDisconnectReason: "connectionLost" })
    await sessionManager.persist(id, tenant.id, { status: "failed", lastDisconnectReason: "logged_out" })
    off()

    const specific = events.filter((e) => e.type !== "session.status").map((e) => e.type)
    expect(specific).toEqual(["session.qr_updated", "session.connected", "session.disconnected"])

    const history = data(await app.inject({ url: `/api/v1/sessions/${id}/events`, headers }))
    expect(history.map((h: { status: string }) => h.status)).toEqual(["failed", "reconnecting", "connected", "qr_required"])

    const qr = data(await app.inject({ url: `/api/v1/sessions/${id}/qr`, headers }))
    expect(qr).toMatchObject({ sessionId: id, status: "failed" })
  })

  it("credentials WhatsApp chiffres au repos et jamais exposes", async () => {
    const { tenant, headers } = await createTenant("A")
    await prisma.waSession.create({ data: { id: "ws_enc", tenantId: tenant.id } })
    const { state, saveCreds, flush } = await usePostgresAuthState("ws_enc")
    await saveCreds()
    await state.keys.set({ "pre-key": { "1": { public: Buffer.from("pub"), private: Buffer.from("priv") } } })
    await flush()

    const row = await prisma.waSession.findUniqueOrThrow({ where: { id: "ws_enc" } })
    expect(row.creds).toMatchObject({ enc: "aes-256-gcm:v1" })
    expect(JSON.stringify(row.creds)).not.toContain(state.creds.advSecretKey)
    const key = await prisma.waAuthKey.findFirstOrThrow({ where: { sessionId: "ws_enc" } })
    expect(key.value).toMatchObject({ enc: "aes-256-gcm:v1" })

    // Relecture : dechiffrement transparent
    const again = await usePostgresAuthState("ws_enc")
    expect(again.state.creds.advSecretKey).toBe(state.creds.advSecretKey)
    const keys = await again.state.keys.get("pre-key", ["1"])
    expect(Buffer.from(keys["1"].private).toString()).toBe("priv")

    // Ancien format en clair toujours lisible
    await prisma.waSession.update({ where: { id: "ws_enc" }, data: { creds: JSON.parse(JSON.stringify(initAuthCreds())) } })
    await expect(usePostgresAuthState("ws_enc")).resolves.toBeTruthy()

    const api = JSON.stringify(data(await (await getApp()).inject({ url: "/api/v1/sessions/ws_enc", headers })))
    expect(api).not.toContain("creds")
    expect(api).not.toContain("aes-256-gcm")
  })
})
