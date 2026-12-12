/**
 * Suivi de la liaison d'une session : QR code / code d'appairage, rafraichis
 * par le flux temps reel (session.qr_updated, session.connected...) et par sondage de secours.
 */
import { api } from "$lib/api"
import type { Session, SessionQr } from "$lib/api/types"
import { live } from "$lib/state"

export class LinkTracker {
  qr = $state<SessionQr | null>(null)
  session = $state<Session | null>(null)

  constructor(
    private sessionId: string,
    private onConnected?: (s: Session) => void,
  ) {}

  get connected() {
    return this.qr?.status === "connected"
  }
  get stopped() {
    return this.qr?.status === "disconnected" || this.qr?.status === "failed"
  }

  async refresh() {
    this.qr = await api.sessions.qr(this.sessionId)
    if (this.qr.status === "connected" && !this.session) {
      this.session = await api.sessions.get(this.sessionId)
      this.onConnected?.(this.session)
    }
  }

  /** Demarre le suivi ; retourne la fonction d'arret (pour $effect). */
  start() {
    void this.refresh()
    const off = live.on((e) => e.type.startsWith("session.") && e.data.sessionId === this.sessionId && this.refresh())
    const timer = setInterval(() => this.refresh(), live.connected ? 15000 : 3000)
    return () => {
      off()
      clearInterval(timer)
    }
  }
}
