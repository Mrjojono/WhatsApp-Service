/** Acces base de la vue "boite de reception" (une ligne par correspondant). */
import { prisma, type Prisma } from "../../infra/prisma.js"

export interface ConversationData {
  pushName: string | null
  lastMessageId: string
  lastMessageAt: Date
  lastDirection: string
  lastType: string
  lastBody: string
  lastStatus: string
  unanswered: number
}

export const conversationsRepository = {
  upsert(tenantId: string, chatId: string, data: ConversationData) {
    return prisma.conversation.upsert({
      where: { tenantId_chatId: { tenantId, chatId } },
      create: { tenantId, chatId, ...data },
      update: data,
    })
  },

  delete(tenantId: string, chatId: string) {
    return prisma.conversation.deleteMany({ where: { tenantId, chatId } })
  },

  /** Conversations les plus recentes ; `q` filtre sur le numero, le nom WhatsApp ou des numeros donnes. */
  list(tenantId: string, opts: { q?: string; chatIds?: string[]; limit: number; offset: number }) {
    const where: Prisma.ConversationWhereInput = { tenantId }
    if (opts.q) {
      where.OR = [
        { chatId: { contains: opts.q, mode: "insensitive" } },
        { pushName: { contains: opts.q, mode: "insensitive" } },
        ...(opts.chatIds?.length ? [{ chatId: { in: opts.chatIds } }] : []),
      ]
    }
    return prisma.conversation.findMany({ where, orderBy: { lastMessageAt: "desc" }, take: opts.limit, skip: opts.offset })
  },
}

export type ConversationRow = Awaited<ReturnType<typeof conversationsRepository.list>>[number]
