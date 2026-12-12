/** Journal d'audit : actions sensibles du tenant (ou de toute la plateforme pour l'admin). */
import { api } from "$lib/api"
import type { AuditLog, PageMeta } from "$lib/api/types"
import { auth, toastError } from "$lib/state"
import { AUDIT_ACTIONS } from "$lib/utils/labels"

/** Familles d'actions filtrables (prefixe) */
export const AUDIT_FILTERS = [
  { id: "", label: "Toutes" },
  { id: "session", label: "Sessions" },
  { id: "api_key", label: "Clés API" },
  { id: "webhook", label: "Webhooks" },
  { id: "tenant", label: "Tenants" },
  { id: "contact", label: "Contacts" },
] as const

export const actionLabel = (action: string) => AUDIT_ACTIONS[action] ?? action

export function targetLabel(a: AuditLog) {
  return a.targetId ? `${a.targetType ?? ""} ${a.targetId}`.trim() : ""
}

export class AuditPage {
  items = $state<AuditLog[] | null>(null)
  meta = $state<PageMeta | null>(null)
  action = $state<string>("")
  page = $state(1)
  /** Admin : vue plateforme (tous les tenants) */
  platform = $state(false)

  get adminView() {
    return auth.isAdmin && this.platform
  }

  async load() {
    try {
      const res = await api.audit.list({ action: this.action || undefined, page: this.page, limit: 30 }, this.adminView)
      this.items = res.data
      this.meta = res.meta
    } catch (e) {
      toastError(e)
    }
  }

  setAction(action: string) {
    this.action = action
    this.page = 1
  }
}
