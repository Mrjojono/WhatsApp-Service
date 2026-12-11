/** Page Tenants (admin) : creation (+ cle), edition, suspension, suppression, « agir en tant que ». */
import { goto } from "$app/navigation"
import { base } from "$app/paths"
import { api } from "$lib/api"
import type { Tenant } from "$lib/api/types"
import { auth, confirm, toast, toastError } from "$lib/state"

export interface TenantDraft {
  id?: string
  name: string
  maxSessions: string
  storeIncomingMedia: boolean
  withKey: boolean
}

export class TenantsPage {
  tenants = $state<Tenant[] | null>(null)
  draft = $state<TenantDraft | null>(null)
  newKey = $state<{ tenant: string; secret: string } | null>(null)

  /** Le tenant systeme (administration) n'est pas liste */
  visible = $derived((this.tenants ?? []).filter((t) => !t.isSystem))

  async load() {
    if (!auth.isAdmin) return
    try {
      this.tenants = await api.tenants.list()
    } catch (e) {
      toastError(e)
    }
  }

  newDraft() {
    this.draft = { name: "", maxSessions: "", storeIncomingMedia: true, withKey: true }
  }

  editDraft(t: Tenant) {
    this.draft = { id: t.id, name: t.name, maxSessions: t.maxSessions?.toString() ?? "", storeIncomingMedia: t.storeIncomingMedia, withKey: false }
  }

  async save(d: TenantDraft) {
    const maxSessions = d.maxSessions === "" ? null : Number(d.maxSessions)
    try {
      if (d.id) {
        await api.tenants.update(d.id, { name: d.name.trim(), maxSessions, storeIncomingMedia: d.storeIncomingMedia })
        toast("Tenant mis à jour", "success")
      } else {
        await this.create(d, maxSessions)
      }
      this.draft = null
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  private async create(d: TenantDraft, maxSessions: number | null) {
    const tenant = await api.tenants.create({ name: d.name.trim(), maxSessions })
    if (!d.storeIncomingMedia) await api.tenants.update(tenant.id, { storeIncomingMedia: false })
    if (d.withKey) {
      const key = await api.apiKeys.create("Clé principale", { tenantId: tenant.id })
      this.newKey = { tenant: tenant.name, secret: key.secret }
    } else toast("Tenant créé", "success")
  }

  async toggleStatus(t: Tenant) {
    const suspending = t.status === "active"
    if (suspending) {
      const ok = await confirm({
        title: `Suspendre « ${t.name} » ?`,
        message: "Ses clés API seront refusées et ses sessions WhatsApp arrêtées (sans être déliées).",
        confirmLabel: "Suspendre",
        danger: true,
      })
      if (!ok) return
    }
    try {
      await api.tenants.update(t.id, { status: suspending ? "suspended" : "active" })
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async remove(t: Tenant) {
    const ok = await confirm({
      title: `Supprimer définitivement « ${t.name} » ?`,
      message: `Sessions, ${t.counts.messages} message(s), contacts, webhooks et clés seront supprimés. Action irréversible.`,
      confirmLabel: "Supprimer",
      danger: true,
    })
    if (!ok) return
    try {
      await api.tenants.remove(t.id)
      toast("Tenant supprimé", "success")
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async actAs(t: Tenant) {
    try {
      await auth.actAs(t.id)
      toast(`Vous agissez pour : ${t.name}`, "success")
      goto(`${base}/dashboard`)
    } catch (e) {
      toastError(e)
    }
  }
}
