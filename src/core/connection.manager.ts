import {
  makeWASocket,
  DisconnectReason,
  proto,
  generateWAMessageFromContent,
  isJidGroup,
  type WAMessage,
  type WASocket,
  type AnyMessageContent,
} from "baileys"
import type { Boom } from "@hapi/boom"
import pino from "pino"
import qrcode from "qrcode"

import { updateQR, expireSession, deleteSessionFiles, SessionModel, useMongoDBAuthState } from "./session.store.js"

const logger = pino({ name: "baileys", level: "warn" })

export type SessionStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "expired"

export interface SessionInfo {
  sessionId: string
  tenantId?: string
  status: SessionStatus
  qrCode?: string
}

export type MessageEventCallback = (tenantId: string | undefined, msg: WAMessage) => void

const QR_TIMEOUT = 60000

// ─── Limites ─────────────────────────────────────────────────────────
const MAX_SESSIONS_PER_TENANT = Number(process.env.MAX_SESSIONS_PER_TENANT) || 5
const MAX_SESSIONS_GLOBAL = Number(process.env.MAX_SESSIONS_GLOBAL) || 20
const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS) || 24 * 60 * 60 * 1000 // 24h

interface SessionRecord {
  sock: WASocket
  tenantId?: string
  status: SessionStatus
  qrCode?: string
  lastActivity: number
}

class ConnectionManager {
  private sessions = new Map<string, SessionRecord>()
  private starting = new Set<string>()
  private messageCallbacks: MessageEventCallback[] = []
  private coldCheckInterval: ReturnType<typeof setInterval> | null = null

  constructor() {
    // Vérification périodique des sessions froides toutes les 10min
    this.coldCheckInterval = setInterval(() => this.evictExpiredSessions(), 600_000)
  }

  onMessage(cb: MessageEventCallback) {
    this.messageCallbacks.push(cb)
  }

  private getTenantSessionCount(tenantId: string): number {
    let count = 0
    for (const record of this.sessions.values()) {
      if (record.tenantId === tenantId) count++
    }
    return count
  }

  private getGlobalSessionCount(): number {
    return this.sessions.size
  }

  private touchActivity(sessionId: string) {
    const record = this.sessions.get(sessionId)
    if (record) {
      record.lastActivity = Date.now()
    }
  }

  private async evictExpiredSessions() {
    const now = Date.now()
    for (const [sessionId, record] of this.sessions) {
      if (record.status !== "connected") continue
      const idle = now - record.lastActivity
      if (idle > SESSION_TTL_MS) {
        logger.info({ sessionId, idle }, "Session inactive >24h, déconnexion")
        await this.stopSession(sessionId)
      }
    }
  }

  async checkLimits(tenantId?: string): Promise<{ allowed: boolean; reason?: string }> {
    if (this.getGlobalSessionCount() >= MAX_SESSIONS_GLOBAL) {
      return { allowed: false, reason: `Maximum global de ${MAX_SESSIONS_GLOBAL} sessions atteint` }
    }
    if (tenantId && this.getTenantSessionCount(tenantId) >= MAX_SESSIONS_PER_TENANT) {
      return { allowed: false, reason: `Maximum de ${MAX_SESSIONS_PER_TENANT} sessions par tenant atteint` }
    }
    return { allowed: true }
  }

  async startSession(
    sessionId: string,
    tenantId?: string,
  ): Promise<{ qrCode?: string; status: SessionStatus }> {
    // Vérifier les limites avant de lancer
    const limits = await this.checkLimits(tenantId)
    if (!limits.allowed) {
      throw new Error(limits.reason)
    }

    if (this.starting.has(sessionId)) {
      const existing = this.sessions.get(sessionId)
      if (existing) {
        return { qrCode: existing.qrCode, status: existing.status }
      }
    }
    this.starting.add(sessionId)

    if (!tenantId) {
      const existingDoc = await SessionModel.findOne({ sessionId })
        .lean()
        .catch(() => null)
      if (existingDoc?.tenantId) {
        tenantId = existingDoc.tenantId
      }
    }

    const existing = this.sessions.get(sessionId)
    if (existing) {
      this.starting.delete(sessionId)
      const st = existing.sock.user ? "connected" as const : "connecting" as const
      return { qrCode: existing.qrCode, status: st }
    }

    const { state, saveCreds } = await useMongoDBAuthState(sessionId)

    return new Promise<{ qrCode?: string; status: SessionStatus }>(
      (resolve, reject) => {
        const sock = makeWASocket({
          auth: state,
          logger,
          syncFullHistory: false,
          markOnlineOnConnect: true,
          browser: ["WhatsApp Service", "Chrome", "1.0.0"],
        })

        const record: SessionRecord = { sock, tenantId, status: "connecting", lastActivity: Date.now() }
        this.sessions.set(sessionId, record)

        const timer = setTimeout(() => {
          this.sessions.delete(sessionId)
          this.starting.delete(sessionId)
          reject(new Error(`Timeout : aucun QR genere en ${QR_TIMEOUT / 1000}s`))
        }, QR_TIMEOUT)

        sock.ev.on("creds.update", saveCreds)

        sock.ev.on(
          "connection.update",
          async ({ connection, lastDisconnect, qr }) => {
            if (qr) {
              clearTimeout(timer)
              const qrBase64 = await qrcode.toDataURL(qr)
              await updateQR(sessionId, qrBase64, tenantId)

              record.qrCode = qrBase64
              record.status = "connecting"

              logger.info(
                `QR genere pour ${sessionId} — scannes-le avec WhatsApp`,
              )

              resolve({ qrCode: qrBase64, status: "connecting" })
            }

            if (connection === "open") {
              clearTimeout(timer)
              record.status = "connected"
              record.lastActivity = Date.now()
              logger.info(`Session ${sessionId} connectee`)

              const updateData: Record<string, unknown> = {
                status: "connected",
                phoneNumber: record.sock.user?.id || "",
                pairedAt: new Date(),
              }
              if (tenantId) updateData.tenantId = tenantId
              await SessionModel.updateOne(
                { sessionId },
                { $set: updateData },
                { upsert: true },
              ).catch((err: Error) =>
                logger.error({ err: err.message }, "Echec mise a jour MongoDB"),
              )

              resolve({ status: "connected" })
            }

            if (connection === "close") {
              const statusCode = (lastDisconnect?.error as Boom)?.output
                ?.statusCode
              const shouldReconnect =
                statusCode !== DisconnectReason.loggedOut

              if (shouldReconnect) {
                logger.info(`Reconnexion de ${sessionId}...`)
                this.sessions.delete(sessionId)
                this.starting.delete(sessionId)
                setTimeout(
                  () => this.startSession(sessionId, tenantId),
                  1000,
                )
              } else {
                logger.warn(`Session ${sessionId} expiree (logout)`)
                expireSession(sessionId)
                deleteSessionFiles(sessionId)
                this.sessions.delete(sessionId)
                this.starting.delete(sessionId)
              }
            }
          },
        )

        sock.ev.on("messages.upsert", ({ messages }) => {
          this.touchActivity(sessionId)
          for (const msg of messages) {
            if (msg.key.fromMe) continue
            for (const cb of this.messageCallbacks) {
              cb(tenantId, msg)
            }
          }
        })
      },
    )
  }

  async sendMessage(
    sessionId: string,
    to: string,
    content: AnyMessageContent,
  ): Promise<string | undefined> {
    const record = this.sessions.get(sessionId)
    if (!record || record.status !== "connected") {
      throw new Error(
        `Session ${sessionId} non disponible (statut: ${record?.status ?? "introuvable"})`,
      )
    }

    this.touchActivity(sessionId)
    const jid = `${to}@s.whatsapp.net`

    // Boutons interactifs (interactiveMessage / nativeFlowMessage)
    const raw = content as Record<string, unknown>
    const buttons = raw.buttons
    if (Array.isArray(buttons) && buttons.length > 0) {
      const textContent = (raw.text as string) || ""
      logger.info(
        { sessionId, to, buttonCount: buttons.length, text: textContent.slice(0, 50) },
        "Envoi d'un message interactif avec boutons",
      )

      try {
        const userJid = record.sock.user?.id || jid
        const privacyTs = String(
          Math.floor(Date.now() / 1000) - 77980457,
        )

        // Construire le message interactif protobuf
        const interactiveMsg = proto.Message.InteractiveMessage.create({
          header: proto.Message.InteractiveMessage.Header.create({
            title: "📱",
            hasMediaAttachment: false,
          }),
          body: proto.Message.InteractiveMessage.Body.create({
            text: textContent,
          }),
          footer: proto.Message.InteractiveMessage.Footer.create({
            text: "WhatsApp Service",
          }),
          nativeFlowMessage:
            proto.Message.InteractiveMessage.NativeFlowMessage.create({
              messageParamsJson: "{}",
              messageVersion: 1,
              buttons: buttons.map((b: any) =>
                proto.Message.InteractiveMessage.NativeFlowMessage.NativeFlowButton.create(
                  {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                      display_text: String(b.text ?? ""),
                      id: String(b.id ?? ""),
                    }),
                  },
                ),
              ),
            }),
        })

        // Envelopper dans generateWAMessageFromContent
        const waMessage = generateWAMessageFromContent(
          jid,
          { interactiveMessage: interactiveMsg },
          { userJid },
        )

        // Noeuds relais requis par WhatsApp pour les messages interactifs
        const bizNode: any = {
          tag: "biz",
          attrs: {
            actual_actors: "2",
            host_storage: "2",
            privacy_mode_ts: privacyTs,
          },
          content: [
            {
              tag: "interactive",
              attrs: { type: "native_flow", v: "1" },
              content: [
                {
                  tag: "native_flow",
                  attrs: { v: "9", name: "mixed" },
                },
              ],
            },
            {
              tag: "quality_control",
              attrs: { source_type: "third_party" },
            },
          ],
        }
        const botNode: any = { tag: "bot", attrs: { biz_bot: "1" } }

        const additionalNodes: any[] = isJidGroup(jid)
          ? [bizNode]
          : [botNode, bizNode]

        await record.sock.relayMessage(jid, waMessage.message!, {
          messageId: waMessage.key.id!,
          additionalNodes,
        })

        logger.info(
          { messageId: waMessage.key.id },
          "Message interactif envoye",
        )
        return waMessage.key.id ?? undefined
      } catch (err: any) {
        logger.error(
          { error: err.message, stack: err.stack },
          "Echec envoi message interactif, fallback vers texte simple",
        )
        // Fallback: envoyer comme texte simple
        const result = await record.sock.sendMessage(jid, {
          text: textContent,
        })
        return result?.key?.id ?? undefined
      }
    }

    const result = await record.sock.sendMessage(jid, content)
    return result?.key?.id ?? undefined
  }

  async stopSession(sessionId: string): Promise<void> {
    const record = this.sessions.get(sessionId)
    if (record) {
      record.sock.ws.close()
      this.sessions.delete(sessionId)
      this.starting.delete(sessionId)
      await expireSession(sessionId)
      await deleteSessionFiles(sessionId)
    }
  }

  /** Ferme toutes les sessions sans les marquer expirees (utilise au shutdown) */
  async closeAll() {
    for (const [sessionId, record] of this.sessions) {
      try { record.sock.ws.close() } catch { /* ignore */ }
    }
    this.sessions.clear()
    this.starting.clear()
  }

  isConnected(sessionId: string): boolean {
    const record = this.sessions.get(sessionId)
    return record?.status === "connected"
  }
}

export const connectionManager = new ConnectionManager()
