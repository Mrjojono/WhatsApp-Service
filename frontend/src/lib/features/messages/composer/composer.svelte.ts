/**
 * Etat et logique du formulaire d'envoi (message simple ou diffusion) :
 * texte, media (fichier ou URL), localisation, boutons, session d'envoi, programmation.
 */
import { api, type BroadcastInput, type SendInput } from "$lib/api"
import type { ButtonDef, Contact, Media, Session } from "$lib/api/types"
import { toast, toastError } from "$lib/state"
import { debounce } from "$lib/utils/debounce"
import { toLocalInput } from "$lib/utils/format"
import { mediaKind, type MediaKind } from "$lib/utils/media"

export type ComposerMode = "single" | "broadcast"
export type ContentKind = "text" | "media" | "location" | "buttons"
export type MediaSource = "file" | "url"

const MAX_BUTTONS = 3
const splitNumbers = (raw: string) => raw.split(/[\s,;]+/).filter(Boolean)
const isPhoneLike = (q: string) => /^\+?\d[\d\s]*$/.test(q)

export class ComposerForm {
  // Destinataires
  to = $state("")
  numbers = $state("")
  selectedTags = $state<string[]>([])
  suggestions = $state<Contact[]>([])

  // Contenu
  kind = $state<ContentKind>("text")
  text = $state("")
  footer = $state("")
  mediaSource = $state<MediaSource>("file")
  mediaType = $state<MediaKind>("image")
  uploaded = $state<Media | null>(null)
  uploading = $state(false)
  mediaUrl = $state("")
  ptt = $state(false)
  lat = $state("")
  lng = $state("")
  placeName = $state("")
  buttons = $state<ButtonDef[]>([{ id: "oui", text: "Oui" }])

  // Options
  sessionId = $state("")
  scheduleOn = $state(false)
  scheduledAt = $state(toLocalInput(new Date(Date.now() + 3600_000)))

  // Donnees de reference
  sessions = $state<Session[]>([])
  tags = $state<Array<{ tag: string; count: number }>>([])
  sending = $state(false)

  constructor(
    readonly mode: ComposerMode,
    initialTo = "",
  ) {
    this.to = initialTo
  }

  async loadReferences() {
    const [sessions, tags] = await Promise.all([api.sessions.list().catch(() => []), api.contacts.tags().catch(() => [])])
    this.sessions = sessions
    this.tags = tags
  }

  get connectedSessions() {
    return this.sessions.filter((s) => s.status === "connected")
  }

  get recipientsCount() {
    const fromNumbers = splitNumbers(this.numbers).filter((n) => n.replace(/\D/g, "").length >= 7).length
    const fromTags = this.tags.filter((t) => this.selectedTags.includes(t.tag)).reduce((n, t) => n + t.count, 0)
    return fromNumbers + fromTags
  }

  get canAddButton() {
    return this.buttons.length < MAX_BUTTONS
  }

  get valid(): boolean {
    if (this.mode === "single" ? !this.to.trim() : this.recipientsCount === 0) return false
    switch (this.kind) {
      case "text":
      case "buttons":
        return !!this.text.trim()
      case "media":
        return this.mediaSource === "file" ? !!this.uploaded : /^https?:\/\//.test(this.mediaUrl)
      case "location":
        return this.lat !== "" && this.lng !== "" && !isNaN(Number(this.lat)) && !isNaN(Number(this.lng))
    }
  }

  get submitLabel() {
    if (this.sending) return "Envoi…"
    if (this.scheduleOn) return "Programmer"
    return this.mode === "broadcast" ? `Diffuser à ${this.recipientsCount} destinataire(s)` : "Envoyer"
  }

  // ─── Actions ───────────────────────────────────

  /** Suggestions de contacts pendant la saisie d'un nom (pas d'un numero). */
  searchContacts = debounce(async (q: string) => {
    if (q.length < 2 || isPhoneLike(q)) {
      this.suggestions = []
      return
    }
    this.suggestions = (await api.contacts.list({ q, limit: 6 }).catch(() => ({ data: [] }))).data
  }, 200)

  pickContact(c: Contact) {
    this.to = c.phone
    this.suggestions = []
  }

  async upload(file: File) {
    this.uploading = true
    try {
      this.uploaded = await api.media.upload(file)
      this.mediaType = mediaKind(file.type)
    } catch (e) {
      toastError(e)
    } finally {
      this.uploading = false
    }
  }

  addButton() {
    if (this.canAddButton) this.buttons.push({ text: "", id: `btn${this.buttons.length + 1}` })
  }

  removeButton(i: number) {
    this.buttons.splice(i, 1)
  }

  /** Corps de la requete selon le type de contenu choisi. */
  content(): Omit<SendInput, "to"> {
    const common: Omit<SendInput, "to"> = {
      sessionId: this.sessionId || undefined,
      scheduledAt: this.scheduleOn ? new Date(this.scheduledAt).toISOString() : undefined,
    }
    switch (this.kind) {
      case "media":
        return {
          ...common,
          type: this.mediaType,
          text: this.text || undefined,
          media:
            this.mediaSource === "file"
              ? { mediaId: this.uploaded?.id, fileName: this.uploaded?.fileName ?? undefined, ptt: this.ptt }
              : { url: this.mediaUrl, ptt: this.ptt },
        }
      case "location":
        return {
          ...common,
          type: "location",
          location: { latitude: Number(this.lat), longitude: Number(this.lng), name: this.placeName || undefined },
        }
      case "buttons":
        return { ...common, text: this.text, footer: this.footer || undefined, buttons: this.buttons.filter((b) => b.text.trim()) }
      default:
        return { ...common, text: this.text }
    }
  }

  /** Envoie ; retourne true en cas de succes. */
  async submit(): Promise<boolean> {
    if (!this.valid) return false
    this.sending = true
    try {
      if (this.mode === "single") await this.sendSingle()
      else await this.sendBroadcast()
      this.text = ""
      this.uploaded = null
      return true
    } catch (e) {
      toastError(e)
      return false
    } finally {
      this.sending = false
    }
  }

  private async sendSingle() {
    const { message } = await api.messages.send({ to: this.to, ...this.content() })
    toast(message.status === "scheduled" ? "Message programmé" : "Message envoyé dans la file", "success")
  }

  private async sendBroadcast() {
    const input: BroadcastInput = { ...this.content(), to: splitNumbers(this.numbers), tags: this.selectedTags }
    const res = await api.messages.broadcast(input)
    toast(`Diffusion lancée : ${res.total} destinataire(s)`, "success")
    if (res.invalid.length) toast(`Numéros ignorés : ${res.invalid.join(", ")}`, "error")
  }
}
