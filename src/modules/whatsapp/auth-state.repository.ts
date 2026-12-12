/** Acces base de l'etat d'authentification Baileys (credentials + cles Signal), deja chiffre. */
import { prisma, Prisma, type Db } from "../../infra/prisma.js"

type Json = Prisma.InputJsonValue

export interface KeyRow {
  type: string
  keyId: string
  value: Json
}

const keyWhere = (sessionId: string, type: string, keyId: string) => ({ sessionId_type_keyId: { sessionId, type, keyId } })

export const authStateRepository = {
  async findCreds(sessionId: string) {
    return (await prisma.waSession.findUnique({ where: { id: sessionId }, select: { creds: true } }))?.creds ?? null
  },

  saveCreds(sessionId: string, creds: Json) {
    return prisma.waSession.update({ where: { id: sessionId }, data: { creds } })
  },

  findKeys(sessionId: string, type: string, keyIds: string[]) {
    return prisma.waAuthKey.findMany({ where: { sessionId, type, keyId: { in: keyIds } }, select: { keyId: true, value: true } })
  },

  /** Ecrit et supprime un lot de cles dans une seule transaction. */
  writeKeys(sessionId: string, upserts: KeyRow[], deletes: Array<Omit<KeyRow, "value">>) {
    return prisma.$transaction([
      ...upserts.map((k) =>
        prisma.waAuthKey.upsert({
          where: keyWhere(sessionId, k.type, k.keyId),
          create: { sessionId, type: k.type, keyId: k.keyId, value: k.value },
          update: { value: k.value },
        }),
      ),
      ...(deletes.length
        ? [prisma.waAuthKey.deleteMany({ where: { sessionId, OR: deletes.map((d) => ({ type: d.type, keyId: d.keyId })) } })]
        : []),
    ])
  },

  clearKeys(sessionId: string) {
    return prisma.waAuthKey.deleteMany({ where: { sessionId } })
  },

  /** Supprime credentials et cles (appareil delie). */
  clearAll(sessionId: string) {
    return prisma.$transaction((tx: Pick<Db, "waAuthKey" | "waSession">) =>
      Promise.all([
        tx.waAuthKey.deleteMany({ where: { sessionId } }),
        tx.waSession.updateMany({ where: { id: sessionId }, data: { creds: Prisma.DbNull } }),
      ]),
    )
  },
}
