import type { WAMessage } from "baileys"
import { afterAll, beforeEach, describe, expect, it } from "vitest"
import { bus, type DomainEvent } from "../../src/infra/events.js"
import { prisma } from "../../src/infra/prisma.js"
import { messageProcessor } from "../../src/modules/messages/message-processor.js"
import { sendQueue } from "../../src/modules/messages/send.queue.js"
import { RECEIPT } from "../../src/modules/whatsapp/session-manager.js"
import { createTenant, data, fakeConnectedSession, getApp, mockWhatsApp, resetDb, sent } from "./helpers.js"

let tenantId: string
let headers: Record<string, string>
let sessionId: string

beforeEach(async () => {
  await resetDb()
  mockWhatsApp()
  const t = await createTenant("Acme")
  tenantId = t.tenant.id
  headers = t.headers
  sessionId = await fakeConnectedSession(tenantId)
})
afterAll(async () => {
  await (await getApp()).close()
})

async function post(url: string, payload: unknown, extra: Record<string, string> = {}) {
  return (await getApp()).inject({ method: "POST", url, headers: { ...headers, ...extra }, payload: payload as object })
}

const job = (attemptsMade: number) => ({ attemptsMade, opts: { attempts: 3 } })

describe("envoi", () => {
  it("met en file puis envoie ; statut sent + evenement message.status", async () => {
    const events: DomainEvent[] = []
    const off = bus.subscribe((e) => events.push(e))

    const res = await post("/api/v1/messages", { to: "+228 90 12 34 56", text: "Bonjour" })
    expect(res.statusCode).toBe(202)
    expect(res.json()).toMatchObject({ success: true, meta: { duplicate: false } })
    const message = data(res)
    expect(message).toMatchObject({ status: "queued", chatId: "22890123456", sessionId })
    expect(await sendQueue.getJob(message.id)).toBeTruthy()

    await messageProcessor.processSend(message.id, job(0))
    off()
    expect(sent[0]).toMatchObject({ sessionId, jid: "22890123456@s.whatsapp.net", content: { text: "Bonjour" } })
    const stored = await prisma.message.findUniqueOrThrow({ where: { id: message.id } })
    expect(stored).toMatchObject({ status: "sent", externalId: "WA_1", attempts: 1 })
    const status = events.find((e) => e.type === "message.status")!
    expect(status.id).toMatch(/^evt_/)
    expect(status.data).toMatchObject({ id: message.id, status: "sent" })
  })

  it("message a boutons => envoi interactif", async () => {
    const res = await post("/api/v1/messages", { to: "22890123456", text: "Choix ?", buttons: [{ id: "y", text: "Oui" }] })
    await messageProcessor.processSend(data(res).id, job(0))
    expect(sent[0].content).toEqual({ interactive: "Choix ?" })
    const stored = await prisma.message.findUniqueOrThrow({ where: { id: data(res).id } })
    expect(stored.type).toBe("interactive")
    expect((stored.payload as Record<string, unknown>).deliveredAs).toBe("native_flow")
  })

  it("boutons refuses apres coup par WhatsApp => renvoi automatique en texte numerote", async () => {
    const res = await post("/api/v1/messages", { to: "22890123456", text: "Choix ?", buttons: [{ id: "y", text: "Oui" }] })
    await messageProcessor.processSend(data(res).id, job(0))
    await messageProcessor.handleReceipt({ sessionId, tenantId, externalId: "WA_1", status: RECEIPT.ERROR })

    expect(sent[1]).toMatchObject({ sessionId, content: { text: "Choix ?\n\n1. Oui" } })
    const stored = await prisma.message.findUniqueOrThrow({ where: { id: data(res).id } })
    expect(stored).toMatchObject({ status: "sent", externalId: "WA_2", error: null })
    expect((stored.payload as Record<string, unknown>).deliveredAs).toBe("text")

    // Si le texte est lui aussi refuse : echec definitif, sans boucle
    await messageProcessor.handleReceipt({ sessionId, tenantId, externalId: "WA_2", status: RECEIPT.ERROR })
    expect(sent).toHaveLength(2)
    expect(await prisma.message.findUniqueOrThrow({ where: { id: data(res).id } })).toMatchObject({ status: "failed" })
  })

  it("idempotence : meme cle (en-tete Idempotency-Key ou champ) => meme message", async () => {
    const a = await post("/api/v1/messages", { to: "22890123456", text: "x" }, { "idempotency-key": "order-42" })
    const b = await post("/api/v1/messages", { to: "22890123456", text: "x", idempotencyKey: "order-42" })
    expect(b.statusCode).toBe(200)
    expect(b.json()).toMatchObject({ meta: { duplicate: true }, data: { id: data(a).id } })
    expect(await prisma.message.count()).toBe(1)
  })

  it("echec temporaire => requeue, puis echec definitif => failed + evenement", async () => {
    const events: string[] = []
    const off = bus.subscribe((e) => events.push(e.type))
    const res = await post("/api/v1/messages", { to: "22890123456", text: "x" })
    const id = data(res).id

    const { sessionManager } = await import("../../src/modules/whatsapp/session-manager.js")
    const { vi } = await import("vitest")
    vi.mocked(sessionManager.sendContent).mockRejectedValue(new Error("socket ferme"))

    await expect(messageProcessor.processSend(id, job(0))).rejects.toThrow("socket ferme")
    expect((await prisma.message.findUniqueOrThrow({ where: { id } })).status).toBe("queued")

    await messageProcessor.processSend(id, job(2)) // derniere tentative
    off()
    expect(await prisma.message.findUniqueOrThrow({ where: { id } })).toMatchObject({ status: "failed", error: "socket ferme", attempts: 2 })
    expect(events).toContain("message.failed")

    // Relance manuelle
    vi.mocked(sessionManager.sendContent).mockResolvedValue("WA_OK")
    const retry = await post(`/api/v1/messages/${id}/retry`, {})
    expect(data(retry).status).toBe("queued")
    await messageProcessor.processSend(id, job(0))
    expect((await prisma.message.findUniqueOrThrow({ where: { id } })).status).toBe("sent")
  })
})

describe("programmation et annulation", () => {
  it("un message programme annule n'est jamais envoye", async () => {
    const at = new Date(Date.now() + 3600_000).toISOString()
    const res = await post("/api/v1/messages", { to: "22890123456", text: "plus tard", scheduledAt: at })
    expect(data(res).status).toBe("scheduled")
    const id = data(res).id
    expect(await (await sendQueue.getJob(id))?.isDelayed()).toBe(true)

    const scheduled = await (await getApp()).inject({ url: "/api/v1/messages?status=scheduled", headers })
    expect(data(scheduled).map((m: { id: string }) => m.id)).toEqual([id])
    expect(scheduled.json().meta).toMatchObject({ page: 1, total: 1, totalPages: 1 })

    const cancel = await post(`/api/v1/messages/${id}/cancel`, {})
    expect(data(cancel).status).toBe("cancelled")
    expect(await sendQueue.getJob(id)).toBeUndefined() // job delayed supprime

    // Meme si un job residuel s'executait, l'envoi est ignore
    expect(await messageProcessor.processSend(id, job(0))).toEqual({ skipped: true })
    expect(sent).toHaveLength(0)

    const again = await post(`/api/v1/messages/${id}/cancel`, {})
    expect(again.statusCode).toBe(409)
  })
})

describe("diffusion", () => {
  it("numeros + tags, dedoublonnage, personnalisation {{name}}", async () => {
    await prisma.contact.createMany({
      data: [
        { tenantId, name: "Ama", phone: "22890000001", tags: ["vip"] },
        { tenantId, name: "Kofi", phone: "22890000002", tags: ["vip"] },
        { tenantId, name: "Yao", phone: "22890000003", tags: [] },
      ],
    })
    const res = await post("/api/v1/messages/broadcast", {
      to: ["22890000001", "22890000003", "invalide"],
      tags: ["vip"],
      text: "Bonjour {{name}} !",
    })
    expect(res.statusCode).toBe(202)
    expect(data(res)).toMatchObject({ total: 3, invalid: ["invalide"] })
    const broadcastId = data(res).broadcastId

    const msgs = await prisma.message.findMany({ where: { broadcastId }, orderBy: { chatId: "asc" } })
    expect(msgs.map((m) => m.body)).toEqual(["Bonjour Ama !", "Bonjour Kofi !", "Bonjour Yao !"])

    const summary = await (await getApp()).inject({ url: `/api/v1/broadcasts/${broadcastId}`, headers })
    expect(data(summary)).toMatchObject({ total: 3, byStatus: { queued: 3 } })

    const cancel = await post(`/api/v1/broadcasts/${broadcastId}/cancel`, {})
    expect(data(cancel).cancelled).toBe(3)
  })
})

describe("reception et accuses", () => {
  const incoming = (id: string, message: WAMessage["message"]): WAMessage =>
    ({
      key: { remoteJid: "22891111111@s.whatsapp.net", id, fromMe: false },
      message,
      pushName: "Client",
      messageTimestamp: Math.floor(Date.now() / 1000),
    }) as WAMessage

  it("stocke toujours les messages entrants (meme sans webhook), sans doublon", async () => {
    const events: DomainEvent[] = []
    const off = bus.subscribe((e) => events.push(e))
    const evt = { sessionId, tenantId, message: incoming("IN1", { buttonsResponseMessage: { selectedButtonId: "yes", selectedDisplayText: "Oui" } }) }
    await messageProcessor.handleIncoming(evt)
    await messageProcessor.handleIncoming(evt)
    off()

    const rows = await prisma.message.findMany({ where: { direction: "incoming" } })
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ chatId: "22891111111", status: "received", type: "interactive_reply", body: "Oui", pushName: "Client" })
    const received = events.find((e) => e.type === "message.received")!
    expect(received.data).toMatchObject({ from: "22891111111", payload: { selectedButtonId: "yes" } })
  })

  it("accuses : sent -> delivered -> read, jamais de retour en arriere", async () => {
    const events: DomainEvent[] = []
    const off = bus.subscribe((e) => events.push(e))
    const id = data(await post("/api/v1/messages", { to: "22890123456", text: "x" })).id
    await messageProcessor.processSend(id, job(0))
    const externalId = (await prisma.message.findUniqueOrThrow({ where: { id } })).externalId!

    await messageProcessor.handleReceipt({ sessionId, tenantId, externalId, status: RECEIPT.DELIVERY_ACK })
    expect((await prisma.message.findUniqueOrThrow({ where: { id } })).status).toBe("delivered")
    await messageProcessor.handleReceipt({ sessionId, tenantId, externalId, status: RECEIPT.READ })
    await messageProcessor.handleReceipt({ sessionId, tenantId, externalId, status: RECEIPT.DELIVERY_ACK })
    const m = await prisma.message.findUniqueOrThrow({ where: { id } })
    off()
    expect(m.status).toBe("read")
    expect(m.readAt).not.toBeNull()
    expect(events.filter((e) => e.type === "message.status").map((e) => e.data.status)).toEqual(["sent", "delivered", "read"])
  })

  it("reaction recue => evenement message.reaction", async () => {
    const events: DomainEvent[] = []
    const off = bus.subscribe((e) => events.push(e))
    await messageProcessor.handleIncoming({
      sessionId,
      tenantId,
      message: incoming("R1", { reactionMessage: { text: "👍", key: { id: "WA_X" } } }),
    })
    off()
    expect(events.map((e) => e.type)).toEqual(["message.reaction"])
    expect(events[0].data).toMatchObject({ type: "reaction", payload: { emoji: "👍", targetMessageId: "WA_X" } })
  })

  it("conversations et fil", async () => {
    await messageProcessor.handleIncoming({ sessionId, tenantId, message: incoming("IN2", { conversation: "Salut" }) })
    await post("/api/v1/messages", { to: "22891111111", text: "Bonjour !" })
    await messageProcessor.handleIncoming({ sessionId, tenantId, message: incoming("IN3", { conversation: "Merci" }) })

    const app = await getApp()
    const conv = data(await app.inject({ url: "/api/v1/conversations", headers }))
    expect(conv).toHaveLength(1)
    expect(conv[0]).toMatchObject({ chatId: "22891111111", name: "Client", unanswered: 1, lastMessage: { body: "Merci" } })

    const thread = await app.inject({ url: "/api/v1/conversations/22891111111/messages", headers })
    expect(data(thread).map((m: { body: string }) => m.body)).toEqual(["Salut", "Bonjour !", "Merci"])
    expect(thread.json().meta).toEqual({ hasMore: false })
  })
})

describe("redemarrage", () => {
  it("les envois interrompus sont marques en echec", async () => {
    await prisma.message.create({ data: { tenantId, direction: "outgoing", chatId: "228", status: "processing" } })
    expect(await messageProcessor.recoverInterrupted()).toBe(1)
    expect((await prisma.message.findFirstOrThrow()).status).toBe("failed")
  })
})
