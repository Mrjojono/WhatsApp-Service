/** Vue d'ensemble : KPI, graphique, sessions, activite recente ; rafraichie en direct. */
import { api } from "$lib/api"
import type { Message, Session, Stats } from "$lib/api/types"
import { auth, live, toastError } from "$lib/state"
import { debounce } from "$lib/utils/debounce"

export const PERIODS = [7, 14, 30] as const

export class DashboardPage {
  stats = $state<Stats | null>(null)
  globalStats = $state<Stats | null>(null)
  sessions = $state<Session[]>([])
  recent = $state<Message[]>([])
  days = $state<number>(14)
  composeOpen = $state(false)

  connectedCount = $derived(this.sessions.filter((s) => s.status === "connected").length)
  messagesInPeriod = $derived(this.stats?.daily.reduce((n, d) => n + d.outgoing + d.incoming, 0) ?? 0)
  needsFirstSession = $derived(!!this.stats && this.sessions.length === 0)

  async load() {
    try {
      const [stats, sessions, recent] = await Promise.all([api.stats(this.days), api.sessions.list(), api.messages.list({ limit: 8 })])
      this.stats = stats
      this.sessions = sessions
      this.recent = recent.data
      if (auth.isAdmin) this.globalStats = await api.stats(this.days, true)
    } catch (e) {
      toastError(e)
    }
  }

  /** Rafraichissement leger sur evenement temps reel ; a retourner depuis un $effect. */
  watch() {
    const refresh = debounce(() => this.load(), 800)
    const off = live.on(() => refresh())
    return () => {
      off()
      refresh.cancel()
    }
  }
}
