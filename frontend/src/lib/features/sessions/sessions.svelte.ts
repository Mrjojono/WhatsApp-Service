/** Page Sessions : liste, creation, actions (connecter, deconnecter, delier), renommage, suppression. */
import { api, type SessionAction } from "$lib/api"
import type { Session } from "$lib/api/types"
import { auth, confirm, live, toast, toastError } from "$lib/state"

const ACTION_MESSAGES: Record<SessionAction, string> = {
  connect: "Connexion en cours",
  disconnect: "Session déconnectée",
  logout: "Appareil délié",
}

export class SessionsPage {
  sessions = $state<Session[] | null>(null)
  showAll = $state(false)
  createOpen = $state(false)
  /** Session dont on affiche le QR / code d'appairage */
  linking = $state<Session | null>(null)
  renaming = $state<Session | null>(null)
  historyOf = $state<Session | null>(null)

  constructor(openCreate = false) {
    this.createOpen = openCreate
  }

  async load() {
    try {
      this.sessions = await api.sessions.list(this.showAll)
    } catch (e) {
      toastError(e)
    }
  }

  /** Recharge a chaque evenement de session ; a retourner depuis un $effect. */
  watch() {
    return live.onPrefix("session.", () => this.load())
  }

  /** Une session d'un autre tenant passe par les routes admin. */
  private viaAdmin(s: Session) {
    return this.showAll && s.tenantId !== auth.me?.tenant.id
  }

  onCreated(session: Session) {
    this.createOpen = false
    this.linking = session
    this.load()
  }

  async act(s: Session, action: SessionAction) {
    if (action === "logout") {
      const ok = await confirm({
        title: "Délier cet appareil ?",
        message: "La session sera déconnectée de WhatsApp. Il faudra scanner un nouveau QR code pour la réutiliser.",
        confirmLabel: "Délier",
        danger: true,
      })
      if (!ok) return
    }
    try {
      const session = await api.sessions.action(s.id, action, this.viaAdmin(s))
      if (action === "connect" && session.status !== "connected") this.linking = session
      toast(ACTION_MESSAGES[action], "success")
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async rename(s: Session, name: string) {
    try {
      await api.sessions.rename(s.id, name)
      this.renaming = null
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async remove(s: Session) {
    const ok = await confirm({
      title: `Supprimer « ${s.name} » ?`,
      message: "La session est déliée de WhatsApp et supprimée. L'historique des messages est conservé.",
      confirmLabel: "Supprimer",
      danger: true,
    })
    if (!ok) return
    try {
      await api.sessions.remove(s.id)
      toast("Session supprimée", "success")
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  closeLinking() {
    this.linking = null
    this.load()
  }
}
