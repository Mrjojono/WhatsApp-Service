/** Carnet de contacts : un contact par numero et par tenant, tags normalises. */
import { countBy, unique } from "../../common/collections.js"
import { badRequest, notFound, orNotFound } from "../../common/errors.js"
import type { PageParams } from "../../common/pagination.js"
import { normalizeChatId, tryNormalizeChatId } from "../../common/phone.js"
import { parseContactsCsv } from "./contacts.csv.js"
import { contactsRepository, type ContactFilter } from "./contacts.repository.js"

export interface ContactInput {
  name: string
  phone: string
  tags?: string[]
  notes?: string | null
}

const SEARCH_LIMIT = 10

/** Tags en minuscules, sans doublons ni vides. */
export const cleanTags = (tags?: string[]) => unique((tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean))

export const contactsService = {
  list(tenantId: string, filter: ContactFilter, page: PageParams) {
    return contactsRepository.findPage(tenantId, filter, page)
  },

  /** Recherche rapide (autocompletion). */
  async search(tenantId: string, q: string) {
    if (!q) return []
    return (await contactsRepository.findPage(tenantId, { q }, { page: 1, limit: SEARCH_LIMIT })).items
  },

  /** Tags utilises, avec le nombre de contacts, tries par nom. */
  async tags(tenantId: string) {
    const counts = countBy(await contactsRepository.allTags(tenantId), (tags) => tags)
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([tag, count]) => ({ tag, count }))
  },

  /** Cree ou met a jour (le numero est la cle unique par tenant). */
  upsert(tenantId: string, input: ContactInput) {
    return contactsRepository.upsert(tenantId, normalizeChatId(input.phone), {
      name: input.name.trim(),
      tags: cleanTags(input.tags),
      notes: input.notes,
    })
  },

  async update(tenantId: string, id: string, input: Partial<ContactInput>) {
    await orNotFound(contactsRepository.findOwned(tenantId, id), "Contact")
    return contactsRepository.update(id, {
      name: input.name?.trim(),
      phone: input.phone ? normalizeChatId(input.phone) : undefined,
      tags: input.tags ? cleanTags(input.tags) : undefined,
      notes: input.notes,
    })
  },

  async remove(tenantId: string, id: string) {
    if ((await contactsRepository.deleteOwned(tenantId, id)) === 0) throw notFound("Contact")
  },

  /** Import en masse (liste JSON et/ou CSV). */
  async import(tenantId: string, input: { contacts?: ContactInput[]; csv?: string }) {
    const parsed = input.csv ? parseContactsCsv(input.csv) : { rows: [], errors: [] }
    const errors = [...parsed.errors]
    const valid: Array<ContactInput & { phone: string }> = []
    for (const row of [...(input.contacts ?? []), ...parsed.rows]) {
      const phone = tryNormalizeChatId(row.phone)
      if (phone && row.name?.trim()) valid.push({ ...row, phone })
      else errors.push(`Contact invalide : ${row.name ?? "?"} / ${row.phone ?? "?"}`)
    }
    if (valid.length === 0) throw badRequest("Aucun contact valide", { errors })

    const phones = unique(valid.map((r) => r.phone))
    const existing = await contactsRepository.existingPhones(tenantId, phones)
    for (const row of valid) await this.upsert(tenantId, row)
    const updated = phones.filter((p) => existing.has(p)).length
    return { created: phones.length - updated, updated, errors }
  },
}
