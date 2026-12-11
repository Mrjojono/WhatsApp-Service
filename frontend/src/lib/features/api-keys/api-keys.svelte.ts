/** Page Cles API : liste (ou toutes pour l'admin), creation, revocation, suppression. */
import { api } from "$lib/api"
import type { ApiKey } from "$lib/api/types"
import { auth, confirm, toast, toastError } from "$lib/state"

export interface NewKeyInput {
  label: string
  tenantId: string
  expiresAt: string
}

export type KeyState = "expired" | "active" | "revoked"
export const keyState = (k: ApiKey): KeyState => (k.expired ? "expired" : k.active ? "active" : "revoked")

export class ApiKeysPage {
  keys = $state<ApiKey[] | null>(null)
  showAll = $state(false)
  createOpen = $state(false)
  /** Cle en clair juste creee (affichee une seule fois) */
  createdSecret = $state<string | null>(null)

  get adminView() {
    return auth.isAdmin && this.showAll
  }

  isCurrent(k: ApiKey) {
    return k.id === auth.me?.apiKeyId
  }

  async load() {
    try {
      this.keys = await api.apiKeys.list(this.adminView)
    } catch (e) {
      toastError(e)
    }
  }

  async create(input: NewKeyInput) {
    try {
      const created = await api.apiKeys.create(input.label.trim(), {
        tenantId: auth.isAdmin && input.tenantId ? input.tenantId : undefined,
        expiresAt: input.expiresAt ? new Date(input.expiresAt).toISOString() : null,
      })
      this.createdSecret = created.secret
      this.createOpen = false
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async toggle(k: ApiKey) {
    if (k.active && this.isCurrent(k)) return toast("Impossible de révoquer la clé utilisée par cette session", "error")
    try {
      await api.apiKeys.update(k.id, { active: !k.active }, this.adminView)
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async remove(k: ApiKey) {
    const ok = await confirm({
      title: `Supprimer la clé « ${k.label} » ?`,
      message: "Les applications qui l'utilisent n'auront plus accès.",
      confirmLabel: "Supprimer",
      danger: true,
    })
    if (!ok) return
    try {
      await api.apiKeys.remove(k.id, this.adminView)
      toast("Clé supprimée", "success")
      this.load()
    } catch (e) {
      toastError(e)
    }
  }
}
