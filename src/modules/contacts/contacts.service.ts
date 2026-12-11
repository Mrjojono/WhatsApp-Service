import { notFound } from "../../infra/errors.js"
import { normalizeChatId, tryNormalizeChatId } from "../../infra/phone.js"
import { Prisma, prisma } from "../../infra/prisma.js"

export interface ContactInput {
  name: string
  phone: string
  tags?: string[]
  notes?: string | null
}

const cleanTags = (tags?: string[]) => [...new Set((tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean))]

/** Analyse un CSV simple : name,phone[,tags separes par ;] (en-tete optionnel). */
export function parseContactsCsv(csv: string): { rows: ContactInput[]; errors: string[] } {
  const rows: ContactInput[] = []
  const errors: string[] = []
  const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  for (const [i, line] of lines.entries()) {
    const cols = line.split(/[,;\t]/).map((c) => c.trim().replace(/^"|"$/g, ""))
    if (i === 0 && /name|nom/i.test(cols[0] ?? "") && /phone|tel|num/i.test(cols[1] ?? "")) continue
    const [name, phone, ...rest] = cols
    if (!name || !phone || !tryNormalizeChatId(phone)) {
      errors.push(`Ligne ${i + 1} ignoree : "${line}"`)
      continue
    }
    rows.push({ name, phone, tags: rest.flatMap((t) => t.split("|")).filter(Boolean) })
  }
  return { rows, errors }
}

export const contactsService = {
  async list(tenantId: string, q: { q?: string; tag?: string; page: number; limit: number }) {
    const where: Prisma.ContactWhereInput = { tenantId }
    if (q.q) where.OR = [{ name: { contains: q.q, mode: "insensitive" } }, { phone: { contains: q.q.replace(/\D/g, "") || q.q } }]
    if (q.tag) where.tags = { has: q.tag.toLowerCase() }
    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({ where, orderBy: { name: "asc" }, skip: (q.page - 1) * q.limit, take: q.limit }),
      prisma.contact.count({ where }),
    ])
    return { contacts, total, page: q.page, totalPages: Math.max(1, Math.ceil(total / q.limit)) }
  },

  async tags(tenantId: string) {
    const rows = await prisma.$queryRaw<Array<{ tag: string; count: bigint }>>`
      SELECT unnest(tags) AS tag, COUNT(*) AS count FROM "Contact"
      WHERE "tenantId" = ${tenantId} GROUP BY tag ORDER BY tag`
    return rows.map((r) => ({ tag: r.tag, count: Number(r.count) }))
  },

  /** Cree ou met a jour (le numero est la cle unique par tenant). */
  async upsert(tenantId: string, input: ContactInput) {
    const phone = normalizeChatId(input.phone)
    const data = { name: input.name.trim(), tags: cleanTags(input.tags), notes: input.notes ?? undefined }
    return prisma.contact.upsert({
      where: { tenantId_phone: { tenantId, phone } },
      create: { tenantId, phone, ...data },
      update: data,
    })
  },

  async update(tenantId: string, id: string, input: Partial<ContactInput>) {
    const c = await prisma.contact.findFirst({ where: { id, tenantId } })
    if (!c) throw notFound("Contact")
    return prisma.contact.update({
      where: { id },
      data: {
        name: input.name?.trim(),
        phone: input.phone ? normalizeChatId(input.phone) : undefined,
        tags: input.tags ? cleanTags(input.tags) : undefined,
        notes: input.notes,
      },
    })
  },

  async remove(tenantId: string, id: string) {
    const res = await prisma.contact.deleteMany({ where: { id, tenantId } })
    if (res.count === 0) throw notFound("Contact")
  },

  async import(tenantId: string, rows: ContactInput[]) {
    let created = 0
    let updated = 0
    const errors: string[] = []
    for (const row of rows) {
      const phone = tryNormalizeChatId(row.phone)
      if (!phone || !row.name?.trim()) {
        errors.push(`Contact invalide : ${row.name ?? "?"} / ${row.phone ?? "?"}`)
        continue
      }
      const existed = await prisma.contact.findUnique({ where: { tenantId_phone: { tenantId, phone } }, select: { id: true } })
      await this.upsert(tenantId, { ...row, phone })
      if (existed) updated++
      else created++
    }
    return { created, updated, errors }
  },
}
