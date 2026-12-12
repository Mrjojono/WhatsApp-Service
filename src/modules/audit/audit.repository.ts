/** Acces base du journal d'audit. */
import { toSkipTake, type PageParams } from "../../common/pagination.js"
import { asJson, prisma, type Prisma } from "../../infra/prisma.js"

export interface AuditRecord {
  tenantId: string | null
  actorType: string
  actorId: string | null
  action: string
  targetType: string | null
  targetId: string | null
  metadata?: Record<string, unknown>
  ip: string | null
  requestId: string | null
}

export interface AuditFilter {
  tenantId?: string
  /** Prefixe d'action (ex: "api_key", "session.logout") */
  action?: string
}

const whereOf = (f: AuditFilter): Prisma.AuditLogWhereInput => ({
  ...(f.tenantId ? { tenantId: f.tenantId } : {}),
  ...(f.action ? { action: { startsWith: f.action } } : {}),
})

export const auditRepository = {
  create(record: AuditRecord) {
    return prisma.auditLog.create({ data: { ...record, metadata: record.metadata ? asJson(record.metadata) : undefined } })
  },

  async findPage(filter: AuditFilter, page: PageParams) {
    const where = whereOf(filter)
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { tenant: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        ...toSkipTake(page),
      }),
      prisma.auditLog.count({ where }),
    ])
    return { items, total }
  },
}

export type AuditRow = Awaited<ReturnType<typeof auditRepository.findPage>>["items"][number]
