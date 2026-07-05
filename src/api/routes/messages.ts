import type { FastifyInstance } from "fastify"
import { prisma } from "../../lib/prisma.js"
import { connectionManager } from "../../core/connection.manager.js"
import { messageQueue } from "../../queue/producer.js"
import { SessionModel } from "../../core/session.store.js"
import type { AnyMessageContent } from "baileys"

export default async function messageRoutes(app: FastifyInstance) {
  // ─── Envoyer un message ─────────────────────────────────────────
  app.post<{
    Body: { to: string; text?: string; type?: string; mediaUrl?: string; sessionId?: string }
  }>("/api/v1/messages", async (request, reply) => {
    const { to, text, type, mediaUrl, sessionId: reqSessionId } = request.body
    const tenantId = request.tenantId!
    const isAdmin = request.isAdmin

    if (!to || !text) {
      return reply
        .status(400)
        .send({ error: "Les champs 'to' et 'text' sont requis" })
    }

    const phone = to.replace(/[^0-9]/g, "")

    // Chercher la session : si sessionId fourni, l'utiliser directement
    let session
    if (reqSessionId) {
      session = await SessionModel.findOne({
        sessionId: reqSessionId,
        status: "connected",
      }).lean()
    } else {
      const filter: Record<string, unknown> = { status: "connected" }
      if (!isAdmin) filter.tenantId = tenantId
      session = await SessionModel.findOne(filter).lean()
    }

    if (!session) {
      let message = "Aucune session WhatsApp connectee."
      if (reqSessionId) {
        message = `Session \"${reqSessionId}\" introuvable ou non connectee.`
      }
      return reply.status(503).send({ error: message })
    }

    let messageContent: AnyMessageContent = { text }
    if (type === "image" && mediaUrl) {
      messageContent = {
        image: { url: mediaUrl },
        caption: text,
      }
    }

    const logTenantId = tenantId || session.tenantId

    if (!logTenantId) {
      return reply.status(500).send({
        error:
          "Erreur interne : session sans tenant. Supprimez la session et recommencez.",
      })
    }

    const log = await prisma.messageLog.create({
      data: {
        tenantId: logTenantId,
        to: phone,
        body: text,
        status: "pending",
        type: type || "text",
      },
    })

    await messageQueue.add("send-message", {
      sessionId: session.sessionId,
      to: phone,
      content: messageContent,
      logId: log.id,
      tenantId: logTenantId,
    })

    return {
      success: true,
      messageId: log.id,
      status: "queued",
    }
  })

  // ─── Historique des messages ────────────────────────────────────
  app.get("/api/v1/messages", async (request, reply) => {
    const tenantId = request.tenantId!
    const { query } = request
    const page = Number((query as any).page) || 1
    const limit = Number((query as any).limit) || 50
    const skip = (page - 1) * limit
    const direction = (query as any).direction as string | undefined // "incoming" | "outgoing"

    const where: Record<string, unknown> = { tenantId }
    if (direction === "incoming" || direction === "outgoing") {
      where.direction = direction
    }

    const [messages, total] = await Promise.all([
      prisma.messageLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.messageLog.count({ where }),
    ])

    return { messages, total, page, totalPages: Math.ceil(total / limit) }
  })
}
