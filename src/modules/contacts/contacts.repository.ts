/** Acces base des contacts. */
import { toSkipTake, type PageParams } from "../../common/pagination.js"
import { prisma, type Prisma } from "../../infra/prisma.js"

export interface ContactFilter {
  q?: string
  tag?: string
}

export interface ContactData {
  name?: string
  phone?: string
  tags?: string[]
  notes?: string | null
}

function whereOf(tenantId: string, f: ContactFilter): Prisma.ContactWhereInput {
  const where: Prisma.ContactWhereInput = { tenantId }
  if (f.q) where.OR = [{ name: { contains: f.q, mode: "insensitive" } }, { phone: { contains: f.q.replace(/\D/g, "") || f.q } }]
  if (f.tag) where.tags = { has: f.tag.toLowerCase() }
  return where
}

export const contactsRepository = {
  async findPage(tenantId: string, filter: ContactFilter, page: PageParams) {
    const where = whereOf(tenantId, filter)
    const [items, total] = await Promise.all([
      prisma.contact.findMany({ where, orderBy: { name: "asc" }, ...toSkipTake(page) }),
      prisma.contact.count({ where }),
    ])
    return { items, total }
  },

  /** Tags de tous les contacts (seule la colonne tags est lue). */
  async allTags(tenantId: string) {
    const rows = await prisma.contact.findMany({ where: { tenantId, NOT: { tags: { isEmpty: true } } }, select: { tags: true } })
    return rows.map((r) => r.tags)
  },

  upsert(tenantId: string, phone: string, data: Omit<ContactData, "phone"> & { name: string }) {
    return prisma.contact.upsert({
      where: { tenantId_phone: { tenantId, phone } },
      create: { tenantId, phone, ...data, notes: data.notes ?? undefined },
      update: { ...data, notes: data.notes ?? undefined },
    })
  },

  findOwned(tenantId: string, id: string) {
    return prisma.contact.findFirst({ where: { id, tenantId }, select: { id: true } })
  },

  update(id: string, data: ContactData) {
    return prisma.contact.update({ where: { id }, data })
  },

  /** Supprime si le contact appartient au tenant ; retourne le nombre supprime. */
  async deleteOwned(tenantId: string, id: string) {
    return (await prisma.contact.deleteMany({ where: { id, tenantId } })).count
  },

  /** Numeros deja presents parmi `phones`. */
  async existingPhones(tenantId: string, phones: string[]) {
    const rows = await prisma.contact.findMany({ where: { tenantId, phone: { in: phones } }, select: { phone: true } })
    return new Set(rows.map((r) => r.phone))
  },

  /** Destinataires d'une diffusion : par id, par tag, ou numeros deja connus. */
  findRecipients(tenantId: string, f: { ids?: string[]; tags?: string[]; phones?: string[] }) {
    const or: Prisma.ContactWhereInput[] = []
    if (f.ids?.length) or.push({ id: { in: f.ids } })
    if (f.tags?.length) or.push({ tags: { hasSome: f.tags } })
    if (f.phones?.length) or.push({ phone: { in: f.phones } })
    if (or.length === 0) return Promise.resolve([])
    return prisma.contact.findMany({ where: { tenantId, OR: or }, select: { phone: true, name: true } })
  },

  /** Noms des contacts pour une liste de numeros (phone -> name). */
  async namesByPhone(tenantId: string, phones: string[]) {
    if (phones.length === 0) return new Map<string, string>()
    const rows = await prisma.contact.findMany({ where: { tenantId, phone: { in: phones } }, select: { phone: true, name: true } })
    return new Map(rows.map((r) => [r.phone, r.name]))
  },

  count(tenantId: string | null) {
    return prisma.contact.count({ where: tenantId ? { tenantId } : {} })
  },

  /** Numeros des contacts dont le nom contient `q`. */
  async phonesMatchingName(tenantId: string, q: string) {
    const rows = await prisma.contact.findMany({
      where: { tenantId, name: { contains: q, mode: "insensitive" } },
      select: { phone: true },
      take: 500,
    })
    return rows.map((r) => r.phone)
  },
}
