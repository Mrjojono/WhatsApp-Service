/**
 * Cycle de vie d'UNE connexion WhatsApp (socket Baileys) :
 *  - coupure reseau => reconnexion avec backoff exponentiel (1s, 2s, 4s... max 60s) ;
 *  - QR jamais scanne => la session s'arrete (status disconnected, raison qr_timeout) ;
 *  - telephone deconnecte (loggedOut) => credentials supprimes, status failed (raison logged_out) ;
 *  - arret volontaire (stop) => jamais de reconnexion.
 */
import {
  Browsers,
  DisconnectReason,
  jidNormalizedUser,
  makeCacheableSignalKeyStore,
  makeWASocket,
  type ConnectionState,
  type WASocket,
} from "baileys"
import type { Boom } from "@hapi/boom"
import qrcode from "qrcode"
import { errorMessage } from "../../common/errors.js"
import { baileysLogger, logger } from "../../infra/logger.js"
import type { SessionStateData } from "../sessions/sessions.repository.js"
import { clearAuthState, usePostgresAuthState } from "./auth-state.js"
import { waVersion } from "./wa-version.js"
import type { IncomingEvent, ReceiptEvent, SessionStatus } from "./whatsapp.types.js"

const log = logger.child({ module: "sessions" })
const MAX_BACKOFF_MS = 60_000

const backoff = (attempt: number) => Math.min(MAX_BACKOFF_MS, 1000 * 2 ** attempt)

/** Ce dont une session a besoin de son gestionnaire. */
export interface SessionHost {
  persist(sessionId: string, tenantId: string, data: SessionStateData & { status?: SessionStatus }): Promise<void>
  finalize(session: ManagedSession, status: SessionStatus, reason: string): Promise<void>
  emit(event: "incoming", payload: IncomingEvent): boolean
  emit(event: "receipt", payload: ReceiptEvent): boolean
}

export class ManagedSession {
  sock: WASocket | null = null
  status: SessionStatus = "connecting"
  private stopping = false
  private attempts = 0
  private reconnectTimer: NodeJS.Timeout | null = null
  private pairingRequested = false
  private flush: (() => Promise<unknown>) | null = null

  constructor(
    readonly id: string,
    readonly tenantId: string,
    private readonly host: SessionHost,
    private readonly pairingPhone?: string,
  ) {}

  get isConnected() {
    return this.status === "connected" && !!this.sock
  }

  async connect(): Promise<void> {
    if (this.stopping) return
    const { state, saveCreds, flush } = await usePostgresAuthState(this.id)
    this.flush = flush
    const version = await waVersion()
    if (this.stopping) return

    const sock = makeWASocket({
      ...(version ? { version } : {}),
      auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, baileysLogger) },
      logger: baileysLogger,
      browser: Browsers.ubuntu("WhatsApp Service"),
      markOnlineOnConnect: false,
      syncFullHistory: false,
    })
    this.sock = sock

    sock.ev.on("creds.update", () => {
      saveCreds().catch((err) => log.error({ sessionId: this.id, err: errorMessage(err) }, "Echec sauvegarde creds"))
    })
    sock.ev.on("connection.update", (update) => {
      this.onConnectionUpdate(sock, update, state.creds.registered).catch((err) =>
        log.error({ sessionId: this.id, err: errorMessage(err) }, "Erreur connection.update"),
      )
    })
    sock.ev.on("messages.upsert", ({ messages, type }) => {
      // "notify" = nouveaux messages ; "append" = historique/synchronisation : ignore
      if (type !== "notify") return
      for (const message of messages) {
        if (!message.key.fromMe) this.host.emit("incoming", { sessionId: this.id, tenantId: this.tenantId, message })
      }
    })
    sock.ev.on("messages.update", (updates) => {
      for (const { key, update } of updates) {
        if (!key.fromMe || !key.id || update.status == null) continue
        this.host.emit("receipt", { sessionId: this.id, tenantId: this.tenantId, externalId: key.id, status: update.status })
      }
    })
  }

  private async onConnectionUpdate(sock: WASocket, update: Partial<ConnectionState>, wasRegistered: boolean) {
    if (sock !== this.sock) return // evenement d'un ancien socket
    if (update.qr) await this.onQr(sock, update.qr)
    if (update.connection === "open") await this.onOpen(sock)
    if (update.connection === "close") await this.onClose(update, wasRegistered)
  }

  private async onQr(sock: WASocket, qr: string) {
    if (!this.pairingPhone) {
      await this.setStatus("qr_required", { qrCode: await qrcode.toDataURL(qr), qrRaw: qr })
    } else if (!this.pairingRequested) {
      this.pairingRequested = true
      const code = await sock.requestPairingCode(this.pairingPhone)
      await this.setStatus("qr_required", { pairingCode: code, qrCode: null, qrRaw: null })
    }
  }

  private async onOpen(sock: WASocket) {
    this.attempts = 0
    await this.setStatus("connected", {
      phoneNumber: sock.user?.id ? jidNormalizedUser(sock.user.id).split("@")[0] : null,
      pushName: sock.user?.name ?? null,
      connectedAt: new Date(),
      qrCode: null,
      qrRaw: null,
      pairingCode: null,
      lastDisconnectReason: null,
    })
    log.info({ sessionId: this.id }, "Session connectee")
  }

  private async onClose(update: Partial<ConnectionState>, wasRegistered: boolean) {
    this.sock = null
    if (this.stopping) return // arret volontaire : stop() gere l'etat

    const code = (update.lastDisconnect?.error as Boom | undefined)?.output?.statusCode
    const reason = (code && DisconnectReason[code]) || update.lastDisconnect?.error?.message || "unknown"

    if (code === DisconnectReason.loggedOut) {
      log.warn({ sessionId: this.id }, "Telephone deconnecte (logout) : credentials supprimes")
      await clearAuthState(this.id)
      return this.host.finalize(this, "failed", "logged_out")
    }
    if (!wasRegistered && this.status === "qr_required" && code === DisconnectReason.timedOut) {
      log.info({ sessionId: this.id }, "QR expire sans scan : session arretee")
      return this.host.finalize(this, "disconnected", "qr_timeout")
    }

    if (code === DisconnectReason.restartRequired) {
      // Normal juste apres le scan du QR : WhatsApp demande de rouvrir la connexion
      log.info({ sessionId: this.id }, "Redemarrage demande par WhatsApp, reconnexion immediate")
      await this.setStatus("connecting", { lastDisconnectReason: null })
      return this.scheduleReconnect(0)
    }

    const delay = backoff(this.attempts)
    this.attempts++
    log.info({ sessionId: this.id, reason, delay }, "Connexion perdue, reconnexion programmee")
    await this.setStatus("reconnecting", { lastDisconnectReason: String(reason) })
    this.scheduleReconnect(delay)
  }

  scheduleReconnect(delay: number) {
    if (this.stopping) return
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      this.connect().catch((err) => {
        log.error({ sessionId: this.id, err: errorMessage(err) }, "Echec reconnexion")
        this.attempts++
        this.scheduleReconnect(backoff(this.attempts))
      })
    }, delay)
  }

  private async setStatus(status: SessionStatus, extra: SessionStateData = {}) {
    this.status = status
    await this.host.persist(this.id, this.tenantId, { ...extra, status })
  }

  /** Ferme le socket. logout=true delie aussi l'appareil cote WhatsApp. */
  async stop(logout: boolean) {
    this.stopping = true
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    const sock = this.sock
    this.sock = null
    if (sock) {
      if (logout) await sock.logout().catch(() => sock.end(undefined))
      else sock.end(undefined)
    }
    await this.flush?.().catch(() => undefined)
  }
}
