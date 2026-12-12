/** Authentification par cle API (stockee dans le navigateur) et tenant courant. */
import { api, ApiError, credentials } from "$lib/api"
import type { Me } from "$lib/api/types"

export const SYSTEM_TENANT_NAME = "__admin__"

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
  /** Nom affichable du tenant courant (le tenant systeme devient "Administration"). */
  get tenantName() {
    const name = this.me?.tenant.name
    return name === SYSTEM_TENANT_NAME ? "Administration" : (name ?? "")
  }
  /** Vrai si un admin agit au nom d'un tenant (et non pour l'administration). */
  get actingAsTenant() {
    return this.isAdmin && this.me?.tenant.name !== SYSTEM_TENANT_NAME
  }

  async login(key: string): Promise<boolean> {
    this.checking = true
    credentials.key = key
    try {
      this.me = await api.me()
      return true
    } catch (e) {
      // Tenant "acting as" supprime ? on retombe sur le tenant de la cle
      if (e instanceof ApiError && e.status === 404 && credentials.actingTenant) {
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

  /** Admin : agir au nom d'un tenant (ou revenir a l'administration avec ""). */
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
