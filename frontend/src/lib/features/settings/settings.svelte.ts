/** Page Parametres : etat du service (sante, dependances) et informations de connexion. */
import { api, apiOrigin } from "$lib/api"
import { duration } from "$lib/utils/format"

export const serviceOrigin = apiOrigin

export class ServiceStatus {
  uptime = $state<number | null>(null)
  checks = $state<Record<string, string>>({})

  get uptimeLabel() {
    return this.uptime === null ? "—" : duration(this.uptime)
  }

  async load() {
    const [health, ready] = await Promise.all([api.health().catch(() => null), api.ready().catch(() => null)])
    this.uptime = health?.uptime ?? null
    this.checks = ready?.checks ?? {}
  }
}
