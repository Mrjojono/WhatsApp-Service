/**
 * Gestion des connexions WhatsApp (Baileys).
 *
 * Chaque session a :
 *  - un etat VOULU en base (desiredState = running | stopped) : decide si on reconnecte ;
 *  - un etat REEL (status) : created | connecting | qr_required | connected | reconnecting | disconnected | failed.
 *
 * Regles :
 *  - arret volontaire (stop/logout/shutdown) => jamais de reconnexion automatique ;
 *  - coupure reseau => reconnexion avec backoff exponentiel (1s, 2s, 4s... max 60s) ;
 *  - QR jamais scanne => la session s'arrete (status disconnected, raison qr_timeout) ;
 *  - telephone deconnecte (loggedOut) => credentials supprimes, status failed (raison logged_out) :
 *    intervention requise (relier l'appareil).
 *
 * Chaque changement d'etat est historise (SessionEvent) et publie sur le bus
 * (session.status + session.connected / session.disconnected / session.qr_updated).
 */
import { EventEmitter } from "node:events"
import {
  Browsers,
  DisconnectReason,
  downloadMediaMessage,
  fetchLatestWaWebVersion,
  generateWAMessageFromContent,
  isJidGroup,
  jidNormalizedUser,
  makeCacheableSignalKeyStore,
  makeWASocket,
  type AnyMessageContent,
  type BinaryNode,
  type ConnectionState,
  type WAMessage,
  type WASocket,
  proto,
} from "baileys"
import type { Boom } from "@hapi/boom"
import qrcode from "qrcode"
import { env } from "../../config/env.js"
import { sessionNotConnected, tooMany } from "../../infra/errors.js"
import { bus } from "../../infra/events.js"
import { baileysLogger, logger as rootLogger } from "../../infra/logger.js"
import { prisma } from "../../infra/prisma.js"
import { clearAuthState, usePostgresAuthState } from "./auth-state.js"
import { buildInteractive, buildLegacyButtons, buildTextFallback, type ButtonDef } from "./outgoing.js"

const log = rootLogger.child({ module: "sessions" })

export type SessionStatus =
  | "created"
  | "connecting"
  | "qr_required"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "failed"

const MAX_BACKOFF_MS = 60_000
const VERSION_TTL_MS = 6 * 3600_000

/**
 * Version de WhatsApp Web annoncee par le socket. La version embarquee dans Baileys
 * devient vite obsolete (WhatsApp refuse alors la connexion : "Connection Failure").
 * On recupere la version courante, mise en cache 6h ; en cas d'echec, version par defaut.
 */
let cachedVersion: { version: [number, number, number]; at: number } | null = null
async function waVersion(): Promise<[number, number, number] | undefined> {
  if (cachedVersion && Date.now() - cachedVersion.at < VERSION_TTL_MS) return cachedVersion.version
  try {
    const { version } = await fetchLatestWaWebVersion({ signal: AbortSignal.timeout(10_000) })
    cachedVersion = { version: version as [number, number, number], at: Date.now() }
    return cachedVersion.version
  } catch (err) {
    log.warn({ err: (err as Error).message }, "Version WhatsApp Web indisponible, version par defaut de Baileys")
    return cachedVersion?.version
  }
}

/** Message recu sur une session (consomme par le module messages). */
export interface IncomingEvent {
  sessionId: string
  tenantId: string
  message: WAMessage
}

/** Accuse de reception d'un message sortant (sent/delivered/read). */
export interface ReceiptEvent {
  sessionId: string
  tenantId: string
  externalId: string
  status: number // proto.WebMessageInfo.Status
}

type SessionUpdate = Partial<{
  status: SessionStatus
  desiredState: "running" | "stopped"
  qrCode: string | null
  qrRaw: string | null
  pairingCode: string | null
  phoneNumber: string | null
  pushName: string | null
  lastDisconnectReason: string | null
  connectedAt: Date | null
}>

class ManagedSession {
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
    private readonly manager: SessionManager,
    private readonly pairingPhone?: string,
  ) {}

  async connect(): Promise<void> {
    if (this.stopping) return
    const { state, saveCreds, flush } = await usePostgresAuthState(this.id)
    this.flush = flush
    if (this.stopping) return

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
      saveCreds().catch((err: Error) => log.error({ sessionId: this.id, err: err.message }, "Echec sauvegarde creds"))
    })

    sock.ev.on("connection.update", (update) => {
      this.onConnectionUpdate(sock, update, state.creds.registered).catch((err: Error) =>
        log.error({ sessionId: this.id, err: err.message }, "Erreur connection.update"),
      )
    })

    sock.ev.on("messages.upsert", ({ messages, type }) => {
      // "notify" = nouveaux messages ; "append" = historique/synchronisation : ignore
      if (type !== "notify") return
      for (const message of messages) {
        if (message.key.fromMe) continue
        this.manager.emit("incoming", { sessionId: this.id, tenantId: this.tenantId, message } satisfies IncomingEvent)
      }
    })

    sock.ev.on("messages.update", (updates) => {
      for (const { key, update } of updates) {
        if (!key.fromMe || !key.id || update.status == null) continue
        this.manager.emit("receipt", {
          sessionId: this.id,
          tenantId: this.tenantId,
          externalId: key.id,
          status: update.status,
        } satisfies ReceiptEvent)
      }
    })
  }

  private async onConnectionUpdate(sock: WASocket, u: Partial<ConnectionState>, wasRegistered: boolean) {
    if (sock !== this.sock) return // evenement d'un ancien socket

    if (u.qr) {
      if (this.pairingPhone) {
        if (!this.pairingRequested) {
          this.pairingRequested = true
          const code = await sock.requestPairingCode(this.pairingPhone)
          await this.setStatus("qr_required", { pairingCode: code, qrCode: null, qrRaw: null })
        }
      } else {
        await this.setStatus("qr_required", { qrCode: await qrcode.toDataURL(u.qr), qrRaw: u.qr })
      }
    }

    if (u.connection === "open") {
      this.attempts = 0
      const user = sock.user
      await this.setStatus("connected", {
        phoneNumber: user?.id ? jidNormalizedUser(user.id).split("@")[0] : null,
        pushName: user?.name ?? null,
        connectedAt: new Date(),
        qrCode: null,
        qrRaw: null,
        pairingCode: null,
        lastDisconnectReason: null,
      })
      log.info({ sessionId: this.id }, "Session connectee")
    }

    if (u.connection === "close") {
      this.sock = null
      if (this.stopping) return // arret volontaire : stop() gere l'etat

      const code = (u.lastDisconnect?.error as Boom | undefined)?.output?.statusCode
      const reason = (code && DisconnectReason[code]) || u.lastDisconnect?.error?.message || "unknown"

      if (code === DisconnectReason.loggedOut) {
        log.warn({ sessionId: this.id }, "Telephone deconnecte (logout) : credentials supprimes")
        await clearAuthState(this.id)
        await this.manager.finalize(this, "failed", "logged_out")
        return
      }

      if (!wasRegistered && this.status === "qr_required" && code === DisconnectReason.timedOut) {
        log.info({ sessionId: this.id }, "QR expire sans scan : session arretee")
        await this.manager.finalize(this, "disconnected", "qr_timeout")
        return
      }

      const delay = code === DisconnectReason.restartRequired ? 0 : Math.min(MAX_BACKOFF_MS, 1000 * 2 ** this.attempts)
      this.attempts++
      log.info({ sessionId: this.id, reason, delay }, "Connexion perdue, reconnexion programmee")
      await this.setStatus("reconnecting", { lastDisconnectReason: String(reason) })
      this.scheduleReconnect(delay)
    }
  }

  scheduleReconnect(delay: number) {
    if (this.stopping) return
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      this.connect().catch((err: Error) => {
        log.error({ sessionId: this.id, err: err.message }, "Echec reconnexion")
        this.attempts++
        this.scheduleReconnect(Math.min(MAX_BACKOFF_MS, 1000 * 2 ** this.attempts))
      })
    }, delay)
  }

  async setStatus(status: SessionStatus, extra: SessionUpdate = {}) {
    this.status = status
    await this.manager.persist(this.id, this.tenantId, { status, ...extra })
  }

  /** Arrete le socket. logout=true delie aussi l'appareil cote WhatsApp. */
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

const DOWN_STATES = new Set(["reconnecting", "disconnected", "failed"])

export class SessionManager extends EventEmitter {
  private sessions = new Map<string, ManagedSession>()
  /** Dernier etat publie par session (evite d'historiser chaque tentative de reconnexion) */
  private lastStatus = new Map<string, string>()

  /** Persiste l'etat d'une session et le publie sur le bus d'evenements. */
  async persist(sessionId: string, tenantId: string, data: SessionUpdate) {
    await prisma.waSession.update({ where: { id: sessionId }, data }).catch((err: Error) => {
      log.error({ sessionId, err: err.message }, "Echec mise a jour session")
    })
    if (data.status) {
      const previous = this.lastStatus.get(sessionId)
      this.lastStatus.set(sessionId, data.status)
      const changed = previous !== data.status
      if (changed) {
        await prisma.sessionEvent
          .create({ data: { sessionId, tenantId, status: data.status, reason: data.lastDisconnectReason ?? null } })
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
      if (changed || data.status === "qr_required") bus.publish("session.status", tenantId, payload)
      const specific =
        data.status === "connected"
          ? "session.connected"
          : data.status === "qr_required"
            ? "session.qr_updated"
            : DOWN_STATES.has(data.status) && !DOWN_STATES.has(previous ?? "")
              ? "session.disconnected"
              : null
      if (specific) bus.publish(specific, tenantId, payload)
    }
  }

  /** Fin de vie d'une session (logout, QR expire) : retiree de la memoire, desiredState = stopped. */
  async finalize(s: ManagedSession, status: SessionStatus, reason: string) {
    await s.stop(false)
    this.sessions.delete(s.id)
    await this.persist(s.id, s.tenantId, {
      status,
      desiredState: "stopped",
      lastDisconnectReason: reason,
      qrCode: null,
      qrRaw: null,
      pairingCode: null,
    })
  }

  async assertCapacity(tenantId: string, tenantMax: number | null) {
    if (this.sessions.size >= env.MAX_SESSIONS_GLOBAL) {
      throw tooMany(`Limite globale de ${env.MAX_SESSIONS_GLOBAL} sessions actives atteinte`)
    }
    const max = tenantMax ?? env.MAX_SESSIONS_PER_TENANT
    if (this.countForTenant(tenantId) >= max) {
      throw tooMany(`Limite de ${max} sessions actives pour ce tenant atteinte`)
    }
  }

  countForTenant(tenantId: string) {
    let n = 0
    for (const s of this.sessions.values()) if (s.tenantId === tenantId) n++
    return n
  }

  isRunning(sessionId: string) {
    return this.sessions.has(sessionId)
  }

  isConnected(sessionId: string) {
    const s = this.sessions.get(sessionId)
    return !!s && s.status === "connected" && !!s.sock
  }

  connectedCount() {
    let n = 0
    for (const s of this.sessions.values()) if (this.isConnected(s.id)) n++
    return n
  }

  /** Sessions connectees d'un tenant (pour choisir automatiquement l'expediteur). */
  connectedFor(tenantId: string): string[] {
    return [...this.sessions.values()].filter((s) => s.tenantId === tenantId && this.isConnected(s.id)).map((s) => s.id)
  }

  /** Demarre une session (deja creee en base). Idempotent. */
  async start(sessionId: string, tenantId: string, opts: { pairingPhone?: string } = {}) {
    if (this.sessions.has(sessionId)) return
    const s = new ManagedSession(sessionId, tenantId, this, opts.pairingPhone)
    this.sessions.set(sessionId, s)
    await this.persist(sessionId, tenantId, {
      status: "connecting",
      desiredState: "running",
      lastDisconnectReason: null,
      pairingCode: null,
    })
    s.connect().catch((err: Error) => {
      log.error({ sessionId, err: err.message }, "Echec demarrage session, nouvelle tentative")
      s.scheduleReconnect(2000)
    })
  }

  /** Arret volontaire. logout=true delie l'appareil et supprime les credentials. */
  async stop(sessionId: string, tenantId: string, opts: { logout?: boolean } = {}) {
    const s = this.sessions.get(sessionId)
    this.sessions.delete(sessionId)
    if (s) await s.stop(!!opts.logout)
    if (opts.logout) await clearAuthState(sessionId)
    await this.persist(sessionId, tenantId, {
      status: "disconnected",
      desiredState: "stopped",
      lastDisconnectReason: opts.logout ? "logout" : "stopped",
      qrCode: null,
      qrRaw: null,
      pairingCode: null,
    })
  }

  /** Au demarrage : relance les sessions qui doivent tourner. */
  async restore() {
    const rows = await prisma.waSession.findMany({
      where: { desiredState: "running", tenant: { status: "active" } },
      select: { id: true, tenantId: true },
    })
    for (const [i, row] of rows.entries()) {
      // Etale les connexions pour ne pas tout ouvrir en meme temps
      setTimeout(() => {
        this.start(row.id, row.tenantId).catch((err: Error) =>
          log.error({ sessionId: row.id, err: err.message }, "Echec restauration"),
        )
      }, i * 500)
    }
    return rows.length
  }

  /** Arret du processus : ferme les sockets sans changer desiredState (restaurees au prochain demarrage). */
  async shutdown() {
    const all = [...this.sessions.values()]
    this.sessions.clear()
    await Promise.all(
      all.map(async (s) => {
        await s.stop(false)
        await prisma.waSession
          .update({ where: { id: s.id }, data: { status: "disconnected", lastDisconnectReason: "shutdown" } })
          .catch(() => undefined)
      }),
    )
  }

  private socketFor(sessionId: string): WASocket {
    const s = this.sessions.get(sessionId)
    if (!s?.sock || s.status !== "connected") {
      throw sessionNotConnected(`Session ${sessionId} non connectee (statut : ${s?.status ?? "arretee"})`)
    }
    return s.sock
  }

  async sendContent(sessionId: string, jid: string, content: AnyMessageContent): Promise<string | null> {
    const res = await this.socketFor(sessionId).sendMessage(jid, content)
    return res?.key?.id ?? null
  }

  /**
   * Envoie un message a boutons. WhatsApp restreint ces formats : on tente
   * nativeFlow, puis l'ancien buttonsMessage, puis un texte avec les choix numerotes.
   */
  async sendInteractive(
    sessionId: string,
    jid: string,
    text: string,
    footer: string | undefined,
    buttons: ButtonDef[],
  ): Promise<{ externalId: string | null; mode: "native_flow" | "legacy_buttons" | "text" }> {
    const sock = this.socketFor(sessionId)
    const userJid = sock.user?.id ?? jid

    try {
      const message = generateWAMessageFromContent(jid, buildInteractive(text, footer, buttons), { userJid })
      const bizNode: BinaryNode = {
        tag: "biz",
        attrs: { actual_actors: "2", host_storage: "2", privacy_mode_ts: "0" },
        content: [
          {
            tag: "interactive",
            attrs: { type: "native_flow", v: "1" },
            content: [{ tag: "native_flow", attrs: { v: "9", name: "mixed" } }],
          },
          { tag: "quality_control", attrs: { source_type: "third_party" } },
        ],
      }
      const additionalNodes: BinaryNode[] = isJidGroup(jid) ? [bizNode] : [{ tag: "bot", attrs: { biz_bot: "1" } }, bizNode]
      await sock.relayMessage(jid, message.message!, { messageId: message.key.id!, additionalNodes })
      return { externalId: message.key.id ?? null, mode: "native_flow" }
    } catch (err) {
      log.warn({ sessionId, err: (err as Error).message }, "nativeFlow refuse, essai du format legacy")
    }

    const legacy = buildLegacyButtons(text, footer, buttons)
    if (legacy) {
      try {
        const message = generateWAMessageFromContent(jid, legacy, { userJid })
        await sock.relayMessage(jid, message.message!, { messageId: message.key.id! })
        return { externalId: message.key.id ?? null, mode: "legacy_buttons" }
      } catch (err) {
        log.warn({ sessionId, err: (err as Error).message }, "buttonsMessage refuse, repli sur texte")
      }
    }

    const res = await sock.sendMessage(jid, { text: buildTextFallback(text, footer, buttons) })
    return { externalId: res?.key?.id ?? null, mode: "text" }
  }

  /** Telecharge le media d'un message entrant. */
  async downloadMedia(sessionId: string, message: WAMessage): Promise<Buffer> {
    const sock = this.sessions.get(sessionId)?.sock
    return (await downloadMediaMessage(
      message,
      "buffer",
      {},
      sock ? { logger: baileysLogger, reuploadRequest: sock.updateMediaMessage } : undefined,
    )) as Buffer
  }
}

export const sessionManager = new SessionManager()
sessionManager.setMaxListeners(50)

export const RECEIPT = proto.WebMessageInfo.Status
