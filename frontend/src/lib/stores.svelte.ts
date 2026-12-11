/**
 * Etat global (runes Svelte 5) : authentification, toasts, evenements temps reel, theme.
 */
import { api, credentials, type ApiError } from "./api"
import type { LiveEvent, Me } from "./types"

// ─── Authentification ───────────────────────────────────────────
class AuthState {
  me = $state<Me | null>(null)
  checking = $state(false)
  ready = $state(false)

  get isAdmin() {
    return !!this.me?.isAdmin
  }
  get loggedIn() {
    return !!this.me
  }

  async login(key: string): Promise<boolean> {
    this.checking = true
    credentials.key = key
    try {
      this.me = await api.me()
      return true
    } catch (e) {
      // Tenant "acting as" supprime ? on retombe sur le tenant de la cle
      if ((e as ApiError).status === 404 && credentials.actingTenant) {
        credentials.actingTenant = ""
        return this.login(key)
      }
      credentials.key = ""
      this.me = null
      throw e
    } finally {
      this.checking = false
      this.ready = true
    }
  }

  async restore() {
    if (!credentials.key) {
      this.ready = true
      return
    }
    try {
      await this.login(credentials.key)
    } catch {
      /* cle invalide : ecran de connexion */
    }
  }

  /** Admin : agir au nom d'un tenant (ou revenir au tenant systeme avec ""). */
  async actAs(tenantId: string) {
    credentials.actingTenant = tenantId
    this.me = await api.me()
  }

  logout() {
    credentials.key = ""
    credentials.actingTenant = ""
    this.me = null
  }
}
export const auth = new AuthState()

// ─── Toasts ─────────────────────────────────────────────────────
export interface Toast {
  id: number
  message: string
  type: "success" | "error" | "info"
}
let toastId = 0
export const toasts = $state<Toast[]>([])

export function toast(message: string, type: Toast["type"] = "info") {
  const id = ++toastId
  toasts.push({ id, message, type })
  setTimeout(() => {
    const i = toasts.findIndex((t) => t.id === id)
    if (i >= 0) toasts.splice(i, 1)
  }, type === "error" ? 6000 : 3500)
}
export const toastError = (e: unknown) => toast((e as Error)?.message ?? String(e), "error")

// ─── Temps reel ─────────────────────────────────────────────────
type Listener = (e: LiveEvent) => void

class LiveState {
  connected = $state(false)
  recent = $state<LiveEvent[]>([])
  private listeners = new Set<Listener>()
  private stop: (() => void) | null = null

  start() {
    this.stopStream()
    this.stop = api.subscribe(
      (e) => {
        this.recent.unshift(e)
        if (this.recent.length > 50) this.recent.length = 50
        for (const l of this.listeners) l(e)
      },
      (ok) => (this.connected = ok),
    )
  }

  stopStream() {
    this.stop?.()
    this.stop = null
    this.connected = false
    this.recent.length = 0
  }

  /** S'abonner aux evenements ; retourne la fonction de desabonnement (a utiliser dans $effect). */
  on(listener: Listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }
}
export const live = new LiveState()

// ─── Theme ──────────────────────────────────────────────────────
class ThemeState {
  dark = $state(false)

  init() {
    const saved = localStorage.getItem("ws_theme")
    this.dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches
    this.apply()
  }
  toggle() {
    this.dark = !this.dark
    localStorage.setItem("ws_theme", this.dark ? "dark" : "light")
    this.apply()
  }
  private apply() {
    document.documentElement.classList.toggle("dark", this.dark)
  }
}
export const theme = new ThemeState()

// ─── Confirmation ───────────────────────────────────────────────
interface ConfirmRequest {
  title: string
  message?: string
  confirmLabel?: string
  danger?: boolean
  resolve: (ok: boolean) => void
}
class ConfirmState {
  current = $state<ConfirmRequest | null>(null)
  ask(opts: Omit<ConfirmRequest, "resolve">): Promise<boolean> {
    return new Promise((resolve) => (this.current = { ...opts, resolve }))
  }
  answer(ok: boolean) {
    this.current?.resolve(ok)
    this.current = null
  }
}
export const confirmDialog = new ConfirmState()
export const confirm = (opts: Omit<ConfirmRequest, "resolve">) => confirmDialog.ask(opts)
