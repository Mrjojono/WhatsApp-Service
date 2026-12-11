/** Page Contacts : recherche, filtre par tag, edition, suppression, import CSV. */
import { api } from "$lib/api"
import type { Contact, PageMeta } from "$lib/api/types"
import { confirm, toast, toastError } from "$lib/state"
import { debounce } from "$lib/utils/debounce"

export interface ContactDraft {
  id?: string
  name: string
  phone: string
  tags: string
  notes: string
}

const parseTags = (raw: string) =>
  raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)

export class ContactsPage {
  contacts = $state<Contact[] | null>(null)
  meta = $state<PageMeta | null>(null)
  tags = $state<Array<{ tag: string; count: number }>>([])
  q = $state("")
  tagFilter = $state<string[]>([])
  page = $state(1)
  editing = $state<ContactDraft | null>(null)
  importOpen = $state(false)

  get activeTag() {
    return this.tagFilter[0] ?? ""
  }
  get filtered() {
    return !!(this.q || this.activeTag)
  }

  async load() {
    try {
      const [list, tags] = await Promise.all([
        api.contacts.list({ q: this.q || undefined, tag: this.activeTag || undefined, page: this.page, limit: 50 }),
        api.contacts.tags(),
      ])
      this.contacts = list.data
      this.meta = list.meta
      this.tags = tags
    } catch (e) {
      toastError(e)
    }
  }

  reload = debounce(() => this.load(), 200)

  edit(c?: Contact) {
    this.editing = c
      ? { id: c.id, name: c.name, phone: c.phone, tags: c.tags.join(", "), notes: c.notes ?? "" }
      : { name: "", phone: "", tags: this.activeTag, notes: "" }
  }

  async save(draft: ContactDraft) {
    const body = { name: draft.name.trim(), phone: draft.phone, tags: parseTags(draft.tags), notes: draft.notes.trim() || null }
    try {
      if (draft.id) await api.contacts.update(draft.id, body)
      else await api.contacts.save(body)
      toast("Contact enregistré", "success")
      this.editing = null
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async remove(c: Contact) {
    if (!(await confirm({ title: `Supprimer ${c.name} ?`, danger: true, confirmLabel: "Supprimer" }))) return
    try {
      await api.contacts.remove(c.id)
      this.load()
    } catch (e) {
      toastError(e)
    }
  }

  async importCsv(csv: string): Promise<boolean> {
    try {
      const res = await api.contacts.importCsv(csv)
      toast(`${res.created} créé(s), ${res.updated} mis à jour`, "success")
      if (res.errors.length) toast(`${res.errors.length} ligne(s) ignorée(s)`, "error")
      this.importOpen = false
      this.load()
      return true
    } catch (e) {
      toastError(e)
      return false
    }
  }
}
