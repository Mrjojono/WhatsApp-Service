/** Page Consommation : totaux et limites sur une periode (mois en cours par defaut). */
import { api } from "$lib/api"
import type { Usage } from "$lib/api/types"
import { toastError } from "$lib/state"

export type UsagePeriod = "month" | "last_month" | "30d"

export const USAGE_PERIODS: Array<{ id: UsagePeriod; label: string }> = [
  { id: "month", label: "Mois en cours" },
  { id: "last_month", label: "Mois dernier" },
  { id: "30d", label: "30 derniers jours" },
]

/** Bornes ISO [from, to) d'une periode. */
export function periodRange(p: UsagePeriod, now = new Date()): { from: string; to: string } {
  const startOfMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 1))
  const y = now.getUTCFullYear()
  const m = now.getUTCMonth()
  switch (p) {
    case "last_month":
      return { from: startOfMonth(y, m - 1).toISOString(), to: startOfMonth(y, m).toISOString() }
    case "30d":
      return { from: new Date(now.getTime() - 30 * 86400_000).toISOString(), to: now.toISOString() }
    default:
      return { from: startOfMonth(y, m).toISOString(), to: now.toISOString() }
  }
}

/** Pourcentage d'utilisation d'une limite (0..100). */
export const percent = (used: number, max: number) => (max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0)

export class UsagePage {
  period = $state<UsagePeriod>("month")
  usage = $state<Usage | null>(null)

  /** Serie au format du graphique (envoyes / recus par jour). */
  daily = $derived(
    (this.usage?.daily ?? []).map((d) => ({ date: d.date, outgoing: d.messagesSent, incoming: d.messagesReceived })),
  )

  async load() {
    const { from, to } = periodRange(this.period)
    try {
      this.usage = await api.usage(from, to)
    } catch (e) {
      toastError(e)
    }
  }
}
