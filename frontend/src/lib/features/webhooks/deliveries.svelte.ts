/** Journal des livraisons d'un webhook : filtre par statut, detail, renvoi manuel. */
import { api } from "$lib/api"
import type { WebhookDelivery } from "$lib/api/types"
import { toast, toastError } from "$lib/state"

export type DeliveryFilter = "" | "success" | "failed" | "pending"

export const DELIVERY_BADGE = {
  success: { label: "OK", tone: "green" },
  failed: { label: "Échec", tone: "red" },
  pending: { label: "En attente", tone: "yellow" },
} as const

export class DeliveryLog {
  items = $state<WebhookDelivery[]>([])
  filter = $state<DeliveryFilter>("")
  expanded = $state<string | null>(null)

  constructor(private webhookId: string) {}

  async load() {
    this.items = await api.webhooks.deliveries(this.webhookId, this.filter || undefined).catch(() => [])
  }

  toggle(id: string) {
    this.expanded = this.expanded === id ? null : id
  }

  async redeliver(d: WebhookDelivery) {
    try {
      await api.webhooks.redeliver(d.id)
      toast("Renvoi programmé", "success")
      setTimeout(() => this.load(), 1500)
    } catch (e) {
      toastError(e)
    }
  }
}
