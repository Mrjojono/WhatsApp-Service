/** Page Webhooks : liste, creation / edition, test, secret, activation, suppression. */
import { api } from "$lib/api"
import type { Webhook } from "$lib/api/types"
import { confirm, toast, toastError } from "$lib/state"
import { WEBHOOK_EVENTS } from "$lib/utils/labels"

export interface WebhookDraft {
  id?: string
  url: string
  description: string
  events: string[]
}

export const eventLabel = (id: string) => (id === "*" ? "Tous les événements" : (WEBHOOK_EVENTS.find((e) => e.id === id)?.label ?? id))

export class WebhooksPage {
  webhooks = $state<Webhook[] | null>(null)
  draft = $state<WebhookDraft | null>(null)
  secretShown = $state<{ url: string; secret: string } | null>(null)
  /** Webhook dont on consulte les livraisons */
  selected = $state<Webhook | null>(null)
  testing = $state<string | null>(null)

  async load() {
    try {
      this.webhooks = await api.webhooks.list()
    } catch (e) {
      toastError(e)
    }
  }

  newDraft() {
    this.draft = { url: "", description: "", events: ["message.received"] }
  }

  editDraft(w: Webhook) {
    this.draft = { id: w.id, url: w.url, description: w.description ?? "", events: [...w.events] }
  }

  async save(d: WebhookDraft) {
    try {
      if (d.id) {
        await api.webhooks.update(d.id, { url: d.url, description: d.description || null, events: d.events })
        toast("Webhook mis à jour", "success")
      } else {
        this.reveal(await api.webhooks.create({ url: d.url, description: d.description || undefined, events: d.events }))
      }
      this.draft = null
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async toggle(w: Webhook) {
    await this.run(() => api.webhooks.update(w.id, { active: !w.active }))
  }

  async test(w: Webhook) {
    this.testing = w.id
    try {
      const r = await api.webhooks.test(w.id)
      if (r.success) toast(`Test réussi : HTTP ${r.status} en ${r.durationMs} ms`, "success")
      else toast(`Échec du test : ${r.error ?? `HTTP ${r.status}`}`, "error")
      this.load()
    } catch (e) {
      toastError(e)
    } finally {
      this.testing = null
    }
  }

  async showSecret(w: Webhook) {
    await this.run(async () => this.reveal(await api.webhooks.get(w.id)), false)
  }

  async rotate(w: Webhook) {
    const ok = await confirm({
      title: "Régénérer le secret ?",
      message: "L'ancien secret cessera immédiatement de fonctionner : mettez à jour la vérification de signature côté serveur.",
      confirmLabel: "Régénérer",
      danger: true,
    })
    if (ok) await this.run(async () => this.reveal(await api.webhooks.rotate(w.id)), false)
  }

  async remove(w: Webhook) {
    if (!(await confirm({ title: "Supprimer ce webhook ?", message: w.url, confirmLabel: "Supprimer", danger: true }))) return
    await this.run(() => api.webhooks.remove(w.id), true, "Webhook supprimé")
  }

  private reveal(w: Webhook) {
    if (w.secret) this.secretShown = { url: w.url, secret: w.secret }
  }

  /** Execute une action, gere l'erreur, recharge la liste si demande. */
  private async run(action: () => Promise<unknown>, reload = true, success?: string) {
    try {
      await action()
      if (success) toast(success, "success")
      if (reload) this.load()
    } catch (e) {
      toastError(e)
    }
  }
}
