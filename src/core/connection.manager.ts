import {
  makeWASocket,
  DisconnectReason,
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

interface SessionRecord {
  sock: WASocket
  tenantId?: string
  status: SessionStatus
  qrCode?: string
}

class ConnectionManager {
  private sessions = new Map<string, SessionRecord>()
  private starting = new Set<string>()
  private messageCallbacks: MessageEventCallback[] = []

  onMessage(cb: MessageEventCallback) {
    this.messageCallbacks.push(cb)
  }

  async startSession(
    sessionId: string,
    tenantId?: string,
  ): Promise<{ qrCode?: string; status: SessionStatus }> {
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

        const record: SessionRecord = { sock, tenantId, status: "connecting" }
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
              await updateQR(sessionId, qr, tenantId)

              record.qrCode = qrBase64
              record.status = "connecting"

              logger.info(
                `📱 QR genere pour ${sessionId} — scannes-le avec WhatsApp`,
              )

              resolve({ qrCode: qrBase64, status: "connecting" })
            }

            if (connection === "open") {
              clearTimeout(timer)
              record.status = "connected"
              logger.info(`✅ Session ${sessionId} connectee`)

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
                logger.info(`🔄 Reconnexion de ${sessionId}...`)
                this.sessions.delete(sessionId)
                this.starting.delete(sessionId)
                setTimeout(
                  () => this.startSession(sessionId, tenantId),
                  1000,
                )
              } else {
                logger.warn(`🔴 Session ${sessionId} expiree (logout)`)
                expireSession(sessionId)
                deleteSessionFiles(sessionId)
                this.sessions.delete(sessionId)
                this.starting.delete(sessionId)
              }
            }
          },
        )

        sock.ev.on("messages.upsert", ({ messages }) => {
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

    const jid = `${to}@s.whatsapp.net`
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

  isConnected(sessionId: string): boolean {
    const record = this.sessions.get(sessionId)
    return record?.status === "connected"
  }
}

export const connectionManager = new ConnectionManager()
