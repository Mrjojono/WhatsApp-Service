/** Acces base des medias (metadonnees ; les fichiers sont dans media.storage). */
import { prisma } from "../../infra/prisma.js"

export interface MediaData {
  id: string
  tenantId: string
  origin: "upload" | "incoming"
  mimeType: string
  fileName: string | null
  size: number
  path: string
}

export const mediaRepository = {
  create(data: MediaData) {
    return prisma.media.create({ data })
  },

  findById(id: string) {
    return prisma.media.findUnique({ where: { id } })
  },

  delete(id: string) {
    return prisma.media.delete({ where: { id } })
  },

  /** Nombre de fichiers et volume stockes sur une periode. */
  async totalsForPeriod(tenantId: string, from: Date, to: Date) {
    const res = await prisma.media.aggregate({
      where: { tenantId, createdAt: { gte: from, lt: to } },
      _sum: { size: true },
      _count: { _all: true },
    })
    return { files: res._count._all, bytes: res._sum.size ?? 0 }
  },
}

export type MediaRow = NonNullable<Awaited<ReturnType<typeof mediaRepository.findById>>>
