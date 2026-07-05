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

const logger = pino({ name: "baileys", level: "info" })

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
      const footerText = (raw.footer as string) || ""
      logger.info(
        { sessionId, to, buttonCount: buttons.length, text: textContent.slice(0, 50) },
        "Envoi d'un message interactif avec boutons",
      )

      // Phase 3: Parser les définitions de boutons enrichies
      interface ParsedButton {
        type: string
        name: string
        buttonParamsJson: string
      }

      function parseButton(b: any): ParsedButton {
        const bt = String(b.text ?? "")
        switch (b.type) {
          case "cta_url":
            return {
              type: "cta_url",
              name: "cta_url",
              buttonParamsJson: JSON.stringify({ display_text: bt, url: String(b.url ?? "") }),
            }
          case "cta_call":
            return {
              type: "cta_call",
              name: "cta_call",
              buttonParamsJson: JSON.stringify({ display_text: bt, phone_number: String(b.phoneNumber ?? "") }),
            }
          case "cta_copy":
            return {
              type: "cta_copy",
              name: "cta_copy",
              buttonParamsJson: JSON.stringify({ display_text: bt, copy_code: String(b.copyCode ?? "") }),
            }
          case "single_select":
            return {
              type: "single_select",
              name: "single_select",
              buttonParamsJson: JSON.stringify({ title: bt, sections: b.sections ?? [] }),
            }
          default:
            return {
              type: "quick_reply",
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({ display_text: bt, id: String(b.id ?? bt) }),
            }
        }
      }

      const parsedButtons = buttons.map(parseButton)

      try {
        const userJid = record.sock.user?.id || jid

        // Phase 2: Noeuds relais avec privacy_mode_ts = "0"
        const bizNode: any = {
          tag: "biz",
          attrs: {
            actual_actors: "2",
            host_storage: "2",
            privacy_mode_ts: "0",
          },
          content: [
            {
              tag: "interactive",
              attrs: { type: "native_flow", v: "1" },
              content: [
                { tag: "native_flow", attrs: { v: "9", name: "mixed" } },
              ],
            },
            {
              tag: "quality_control",
              attrs: { source_type: "third_party" },
            },
          ],
        }
        const botNode: any = { tag: "bot", attrs: { biz_bot: "1" } }
        const additionalNodes: any[] = isJidGroup(jid) ? [bizNode] : [botNode, bizNode]

        // Phase 2: Construire le message interactif protobuf (header fixé)
        const interactiveMsg = proto.Message.InteractiveMessage.create({
          header: proto.Message.InteractiveMessage.Header.create({
            title: "",
            hasMediaAttachment: false,
          }),
          body: proto.Message.InteractiveMessage.Body.create({
            text: textContent,
          }),
          footer: proto.Message.InteractiveMessage.Footer.create({
            text: footerText || "WhatsApp Service",
          }),
          nativeFlowMessage:
            proto.Message.InteractiveMessage.NativeFlowMessage.create({
              messageParamsJson: "{}",
              messageVersion: 1,
              buttons: parsedButtons.map((b) =>
                proto.Message.InteractiveMessage.NativeFlowMessage.NativeFlowButton.create({
                  name: b.name,
                  buttonParamsJson: b.buttonParamsJson,
                }),
              ),
            }),
        })

        const waMessage = generateWAMessageFromContent(
          jid,
          { interactiveMessage: interactiveMsg },
          { userJid },
        )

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
        // Phase 1: Log complet de l'erreur
        console.error("❌ INTERACTIVE MESSAGE ERROR:", err)
        logger.error(
          { error: err.message, stack: err.stack, messageText: textContent.slice(0, 100), buttonCount: buttons.length },
          "Echec envoi message interactif",
        )

        // Phase 4: Fallback vers le format legacy buttonsMessage
        try {
          const quickReplyButtons = parsedButtons.filter((b) => b.type === "quick_reply")
          if (quickReplyButtons.length > 0) {
            const legacyMsg = {
              buttonsMessage: proto.Message.ButtonsMessage.create({
                contentText: textContent,
                footerText: footerText || "WhatsApp Service",
                headerType: proto.Message.ButtonsMessage.HeaderType.EMPTY,
                buttons: quickReplyButtons.map((b, i) => {
                  const params = JSON.parse(b.buttonParamsJson) as Record<string, string>
                  return proto.Message.ButtonsMessage.Button.create({
                    buttonId: params.id || `btn_${i}`,
                    buttonText: proto.Message.ButtonsMessage.Button.ButtonText.create({
                      displayText: params.display_text || params.id || `Option ${i + 1}`,
                    }),
                    type: proto.Message.ButtonsMessage.Button.Type.RESPONSE,
                  })
                }),
              }),
            }

            const legacyWAMsg = generateWAMessageFromContent(jid, legacyMsg, {
              userJid: record.sock.user?.id || jid,
            })

            await record.sock.relayMessage(jid, legacyWAMsg.message!, {
              messageId: legacyWAMsg.key.id!,
            })

            logger.info(
              { messageId: legacyWAMsg.key.id },
              "Message legacy buttonsMessage envoye (fallback)",
            )
            return legacyWAMsg.key.id ?? undefined
          }
        } catch (legacyErr: any) {
          console.error("❌ LEGACY BUTTONS FALLBACK ERROR:", legacyErr)
          logger.error(
            { error: legacyErr.message },
            "Echec fallback buttonsMessage",
          )
        }

        // Fallback final: texte simple
        logger.warn(
          { textLength: textContent.length },
          "Fallback vers texte simple",
        )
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
