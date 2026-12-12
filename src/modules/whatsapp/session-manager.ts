/**
 * Registre des connexions WhatsApp du processus.
 *
 * Chaque session a un etat VOULU en base (desiredState = running | stopped : decide si on
 * reconnecte, et si on restaure au demarrage) et un etat REEL (status). Chaque changement
 * d'etat est historise (SessionEvent) et publie sur le bus d'evenements.
 */
import { EventEmitter } from "node:events"
import { downloadMediaMessage, type AnyMessageContent, type WAMessage, type WASocket } from "baileys"
import { env } from "../../config/env.js"
import { errorMessage, sessionNotConnected, tooMany } from "../../common/errors.js"
import { bus } from "../../infra/events.js"
import { baileysLogger, logger } from "../../infra/logger.js"
import { sessionsRepository, type SessionStateData } from "../sessions/sessions.repository.js"
import { clearAuthState } from "./auth-state.js"
import { sendInteractive, type InteractiveResult } from "./interactive-sender.js"
import { ManagedSession, type SessionHost } from "./managed-session.js"
import type { ButtonDef } from "./outgoing.js"
import { isStatusChange, statusEvents } from "./session-status.js"
import type { SessionStatus } from "./whatsapp.types.js"

export { RECEIPT, type IncomingEvent, type ReceiptEvent, type SessionStatus } from "./whatsapp.types.js"

const log = logger.child({ module: "sessions" })
const RESTORE_SPACING_MS = 500

/** Etat remis a zero quand une session s'arrete. */
const STOPPED_STATE = { desiredState: "stopped", qrCode: null, qrRaw: null, pairingCode: null } as const

export class SessionManager extends EventEmitter implements SessionHost {
  private sessions = new Map<string, ManagedSession>()
  /** Dernier etat publie par session (evite d'historiser chaque tentative de reconnexion) */
  private lastStatus = new Map<string, string>()

  /** Persiste l'etat d'une session, l'historise et le publie sur le bus. */
  async persist(sessionId: string, tenantId: string, data: SessionStateData & { status?: SessionStatus }) {
    await sessionsRepository.update(sessionId, data).catch((err) => log.error({ sessionId, err: errorMessage(err) }, "Echec mise a jour session"))
    if (!data.status) return

    const previous = this.lastStatus.get(sessionId)
    this.lastStatus.set(sessionId, data.status)
    if (isStatusChange(previous, data.status)) {
      await sessionsRepository
        .createEvent({ sessionId, tenantId, status: data.status, reason: data.lastDisconnectReason ?? null })
        .catch(() => undefined)
    }
    const payload = {
      sessionId,
      status: data.status,
      phoneNumber: data.phoneNumber ?? undefined,
      reason: data.lastDisconnectReason ?? undefined,
      hasQr: !!data.qrCode,
      pairingCode: data.pairingCode ?? undefined,
    }
    for (const type of statusEvents(previous, data.status)) bus.publish(type, tenantId, payload)
  }

  /** Fin de vie d'une session (logout, QR expire) : retiree de la memoire, desiredState = stopped. */
  async finalize(session: ManagedSession, status: SessionStatus, reason: string) {
    await session.stop(false)
    this.sessions.delete(session.id)
    await this.persist(session.id, session.tenantId, { ...STOPPED_STATE, status, lastDisconnectReason: reason })
  }

  // ─── Capacite et etat ─────────────────────────────────────────

  async assertCapacity(tenantId: string, tenantMax: number | null) {
    if (this.sessions.size >= env.MAX_SESSIONS_GLOBAL) {
      throw tooMany(`Limite globale de ${env.MAX_SESSIONS_GLOBAL} sessions actives atteinte`)
    }
    const max = tenantMax ?? env.MAX_SESSIONS_PER_TENANT
    if (this.forTenant(tenantId).length >= max) throw tooMany(`Limite de ${max} sessions actives pour ce tenant atteinte`)
  }

  private forTenant(tenantId: string) {
    return [...this.sessions.values()].filter((s) => s.tenantId === tenantId)
  }

  isRunning(sessionId: string) {
    return this.sessions.has(sessionId)
  }

  isConnected(sessionId: string) {
    return !!this.sessions.get(sessionId)?.isConnected
  }

  connectedCount() {
    return [...this.sessions.keys()].filter((id) => this.isConnected(id)).length
  }

  /** Sessions connectees d'un tenant (pour choisir automatiquement l'expediteur). */
  connectedFor(tenantId: string): string[] {
    return this.forTenant(tenantId)
      .map((s) => s.id)
      .filter((id) => this.isConnected(id))
  }

  // ─── Cycle de vie ─────────────────────────────────────────────

  /** Demarre une session (deja creee en base). Idempotent. */
  async start(sessionId: string, tenantId: string, opts: { pairingPhone?: string } = {}) {
    if (this.sessions.has(sessionId)) return
    const session = new ManagedSession(sessionId, tenantId, this, opts.pairingPhone)
    this.sessions.set(sessionId, session)
    await this.persist(sessionId, tenantId, { status: "connecting", desiredState: "running", lastDisconnectReason: null, pairingCode: null })
    session.connect().catch((err) => {
      log.error({ sessionId, err: errorMessage(err) }, "Echec demarrage session, nouvelle tentative")
      session.scheduleReconnect(2000)
    })
  }

  /** Arret volontaire. logout=true delie l'appareil et supprime les credentials. */
  async stop(sessionId: string, tenantId: string, opts: { logout?: boolean } = {}) {
    const session = this.sessions.get(sessionId)
    this.sessions.delete(sessionId)
    if (session) await session.stop(!!opts.logout)
    if (opts.logout) await clearAuthState(sessionId)
    await this.persist(sessionId, tenantId, { ...STOPPED_STATE, status: "disconnected", lastDisconnectReason: opts.logout ? "logout" : "stopped" })
  }

  /** Au demarrage : relance (de facon etalee) les sessions qui doivent tourner. */
  async restore() {
    const rows = await sessionsRepository.findRestorable()
    rows.forEach((row, i) => {
      setTimeout(() => {
        this.start(row.id, row.tenantId).catch((err) => log.error({ sessionId: row.id, err: errorMessage(err) }, "Echec restauration"))
      }, i * RESTORE_SPACING_MS)
    })
    return rows.length
  }

  /** Arret du processus : ferme les sockets sans changer desiredState (restaurees au prochain demarrage). */
  async shutdown() {
    const all = [...this.sessions.values()]
    this.sessions.clear()
    await Promise.all(
      all.map(async (s) => {
        await s.stop(false)
        await sessionsRepository.update(s.id, { status: "disconnected", lastDisconnectReason: "shutdown" }).catch(() => undefined)
      }),
    )
  }

  // ─── Envoi / reception ────────────────────────────────────────

  private socketFor(sessionId: string): WASocket {
    const session = this.sessions.get(sessionId)
    if (!session?.sock || !session.isConnected) {
      throw sessionNotConnected(`Session ${sessionId} non connectee (statut : ${session?.status ?? "arretee"})`)
    }
    return session.sock
  }

  async sendContent(sessionId: string, jid: string, content: AnyMessageContent): Promise<string | null> {
    const res = await this.socketFor(sessionId).sendMessage(jid, content)
    return res?.key?.id ?? null
  }

  sendInteractive(sessionId: string, jid: string, text: string, footer: string | undefined, buttons: ButtonDef[]): Promise<InteractiveResult> {
    return sendInteractive(this.socketFor(sessionId), jid, text, footer, buttons)
  }

  /** Telecharge le media d'un message entrant. */
  async downloadMedia(sessionId: string, message: WAMessage): Promise<Buffer> {
    const sock = this.sessions.get(sessionId)?.sock
    const reupload = sock ? { logger: baileysLogger, reuploadRequest: sock.updateMediaMessage } : undefined
    return (await downloadMediaMessage(message, "buffer", {}, reupload)) as Buffer
  }
}

export const sessionManager = new SessionManager()
sessionManager.setMaxListeners(50)
