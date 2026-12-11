/** Page Messages : filtres, pagination, detail, annulation / relance, diffusions. */
import { api } from "$lib/api"
import type { Message, PageMeta } from "$lib/api/types"
import { confirm, live, toast, toastError } from "$lib/state"
import { debounce } from "$lib/utils/debounce"

export type MessageTab = "all" | "outgoing" | "incoming" | "scheduled" | "failed"

export const MESSAGE_TABS: Array<{ id: MessageTab; label: string }> = [
  { id: "all", label: "Tous" },
  { id: "outgoing", label: "Envoyés" },
  { id: "incoming", label: "Reçus" },
  { id: "scheduled", label: "Programmés" },
  { id: "failed", label: "Échecs" },
]

export type BroadcastSummary = { total: number; byStatus: Record<string, number> }

/** Filtres API correspondant a un onglet */
function tabFilter(tab: MessageTab) {
  if (tab === "outgoing" || tab === "incoming") return { direction: tab }
  if (tab === "scheduled" || tab === "failed") return { status: tab }
  return {}
}

export const canCancel = (m: Message) => m.status === "scheduled" || m.status === "queued"
export const canRetry = (m: Message) => m.status === "failed" && m.direction === "outgoing"

export class MessagesPage {
  tab = $state<MessageTab>("all")
  q = $state("")
  page = $state(1)
  messages = $state<Message[] | null>(null)
  meta = $state<PageMeta | null>(null)
  detail = $state<Message | null>(null)
  broadcast = $state<BroadcastSummary | null>(null)
  compose = $state<"single" | "broadcast" | null>(null)

  constructor(initialStatus: string | null) {
    if (initialStatus === "failed" || initialStatus === "scheduled") this.tab = initialStatus
  }

  async load() {
    try {
      const res = await api.messages.list({ page: this.page, limit: 25, q: this.q || undefined, ...tabFilter(this.tab) })
      this.messages = res.data
      this.meta = res.meta
    } catch (e) {
      toastError(e)
    }
  }

  reload = debounce(() => this.load(), 200)

  setTab(tab: MessageTab) {
    this.tab = tab
    this.page = 1
  }

  watch() {
    return live.onPrefix("message.", () => this.reload())
  }

  async open(m: Message) {
    this.detail = m
    this.broadcast = m.broadcastId ? await api.messages.broadcastSummary(m.broadcastId).catch(() => null) : null
  }

  async cancel(m: Message) {
    const ok = await confirm({ title: "Annuler ce message ?", message: "Il ne sera pas envoyé.", confirmLabel: "Annuler le message", danger: true })
    if (!ok) return
    await this.mutate(() => api.messages.cancel(m.id), "Message annulé")
  }

  async retry(m: Message) {
    await this.mutate(() => api.messages.retry(m.id), "Message relancé")
  }

  async cancelBroadcast(id: string) {
    const ok = await confirm({
      title: "Annuler la diffusion ?",
      message: "Les envois pas encore partis seront annulés.",
      confirmLabel: "Annuler les envois",
      danger: true,
    })
    if (!ok) return
    try {
      const res = await api.messages.cancelBroadcast(id)
      toast(`${res.cancelled} envoi(s) annulé(s)`, "success")
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  onSent() {
    this.compose = null
    this.load()
  }

  /** Action sur le message affiche : met a jour le detail et la liste. */
  private async mutate(action: () => Promise<Message>, success: string) {
    try {
      this.detail = await action()
      toast(success, "success")
      this.load()
    } catch (e) {
      toastError(e)
    }
  }
}
