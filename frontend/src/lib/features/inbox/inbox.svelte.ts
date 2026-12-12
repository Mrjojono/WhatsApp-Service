/**
 * Boite de reception : conversations, fil du correspondant selectionne,
 * reponses (texte / piece jointe), mises a jour en direct.
 */
import { tick } from "svelte"
import { goto } from "$app/navigation"
import { base } from "$app/paths"
import { api } from "$lib/api"
import type { Conversation, LiveEvent, Message } from "$lib/api/types"
import { live, toast, toastError } from "$lib/state"
import { debounce } from "$lib/utils/debounce"
import { phone } from "$lib/utils/format"
import { mediaKind } from "$lib/utils/media"
import { groupByDay, upsert } from "./thread"

const NEAR_BOTTOM_PX = 80

export class InboxPage {
  conversations = $state<Conversation[] | null>(null)
  q = $state("")
  selected = $state<string | null>(null)
  thread = $state<Message[]>([])
  hasMore = $state(false)
  loadingThread = $state(false)
  reply = $state("")
  sending = $state(false)
  savingContact = $state(false)
  /** Element defilant du fil (lie par bind:this) */
  scroller = $state<HTMLDivElement>()

  current = $derived(this.conversations?.find((c) => c.chatId === this.selected))
  title = $derived(this.current?.name ?? (this.selected ? phone(this.selected) : ""))
  grouped = $derived(groupByDay(this.thread))

  constructor(initialChat: string | null) {
    this.selected = initialChat
  }

  // ─── Chargements ───────────────────────────────

  async loadConversations() {
    try {
      this.conversations = await api.conversations.list(this.q || undefined)
    } catch (e) {
      toastError(e)
    }
  }

  searchConversations = debounce(() => this.loadConversations(), 250)

  async loadThread(chatId: string) {
    this.loadingThread = true
    try {
      const res = await api.conversations.thread(chatId)
      this.thread = res.messages
      this.hasMore = res.hasMore
      await this.scrollToBottom(false)
    } catch (e) {
      toastError(e)
    } finally {
      this.loadingThread = false
    }
  }

  /** Charge les messages plus anciens en conservant la position de lecture. */
  async loadOlder() {
    if (!this.selected || !this.thread.length) return
    const previousHeight = this.scroller?.scrollHeight ?? 0
    const res = await api.conversations.thread(this.selected, this.thread[0].createdAt)
    this.thread = [...res.messages, ...this.thread]
    this.hasMore = res.hasMore
    await tick()
    if (this.scroller) this.scroller.scrollTop = this.scroller.scrollHeight - previousHeight
  }

  // ─── Temps reel ────────────────────────────────

  watch() {
    return live.onPrefix("message.", (e) => this.onMessageEvent(e))
  }

  private async onMessageEvent(e: LiveEvent) {
    const m = e.data as Message
    if (m.chatId === this.selected) {
      const atBottom = this.isNearBottom()
      if (upsert(this.thread, m) && atBottom) await this.scrollToBottom(true)
    }
    this.searchConversations()
  }

  // ─── Actions ───────────────────────────────────

  open(chatId: string) {
    this.selected = chatId
    goto(`${base}/inbox?chat=${encodeURIComponent(chatId)}`, { replaceState: true, keepFocus: true, noScroll: true })
  }

  close() {
    this.selected = null
  }

  async send() {
    const text = this.reply.trim()
    if (!this.selected || !text) return
    this.sending = true
    try {
      const { message } = await api.messages.send({ to: this.selected, text })
      this.reply = ""
      upsert(this.thread, message)
      await this.scrollToBottom(true)
    } catch (e) {
      toastError(e)
    } finally {
      this.sending = false
    }
  }

  async attach(file: File) {
    if (!this.selected) return
    try {
      const media = await api.media.upload(file)
      await api.messages.send({
        to: this.selected,
        type: mediaKind(file.type),
        text: this.reply.trim() || undefined,
        media: { mediaId: media.id, fileName: media.fileName ?? undefined },
      })
      this.reply = ""
    } catch (e) {
      toastError(e)
    }
  }

  async saveContact(name: string) {
    if (!this.selected) return
    this.savingContact = true
    try {
      await api.contacts.save({ name, phone: this.selected })
      toast("Contact enregistré", "success")
      this.loadConversations()
    } catch (e) {
      toastError(e)
    } finally {
      this.savingContact = false
    }
  }

  // ─── Defilement ────────────────────────────────

  private isNearBottom() {
    const s = this.scroller
    return !s || s.scrollHeight - s.scrollTop - s.clientHeight < NEAR_BOTTOM_PX
  }

  private async scrollToBottom(smooth: boolean) {
    await tick()
    this.scroller?.scrollTo({ top: this.scroller.scrollHeight, behavior: smooth ? "smooth" : "auto" })
  }
}
