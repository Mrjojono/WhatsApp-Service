/**
 * Logique de la coque de l'application : barre laterale (reduite / mobile),
 * raccourcis clavier, selecteur de tenant (admin) et cycle de vie du flux temps reel.
 */
import { goto } from "$app/navigation"
import { base } from "$app/paths"
import { api } from "$lib/api"
import type { Tenant } from "$lib/api/types"
import { auth, live, toast, toastError } from "$lib/state"
import { navItems, type NavItem } from "./nav"

const SIDEBAR_STORAGE = "ws_sidebar"

class ShellState {
  collapsed = $state(false)
  mobileOpen = $state(false)
  showShortcuts = $state(false)
  tenants = $state<Tenant[]>([])

  nav = $derived<NavItem[]>(navItems(auth.isAdmin))

  init() {
    this.collapsed = localStorage.getItem(SIDEBAR_STORAGE) === "collapsed"
  }

  toggleSidebar() {
    this.collapsed = !this.collapsed
    localStorage.setItem(SIDEBAR_STORAGE, this.collapsed ? "collapsed" : "open")
  }

  /** Entree de navigation correspondant au chemin courant. */
  current(path: string) {
    return this.nav.find((n) => path.startsWith(n.href))
  }

  /** Ctrl+1..9 : navigation ; ? : aide. Ignore la saisie dans les champs. */
  onKeydown(e: KeyboardEvent) {
    const target = e.target as HTMLElement
    if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return
    if (e.key === "?") this.showShortcuts = true
    if ((e.ctrlKey || e.metaKey) && /^[1-9]$/.test(e.key)) {
      const item = this.nav[Number(e.key) - 1]
      if (item) {
        e.preventDefault()
        goto(base + item.href)
      }
    }
  }

  async loadTenants() {
    if (!auth.isAdmin) return
    this.tenants = (await api.tenants.list().catch(() => [])).filter((t) => !t.isSystem)
  }

  async switchTenant(id: string) {
    try {
      await auth.actAs(id)
      toast(`Vous agissez pour : ${auth.tenantName}`, "success")
    } catch (e) {
      toastError(e)
    }
  }

  /** Demarre le flux temps reel ; retourne la fonction d'arret (pour $effect). */
  startLive() {
    live.start()
    return () => live.stopStream()
  }
}

export const shell = new ShellState()
