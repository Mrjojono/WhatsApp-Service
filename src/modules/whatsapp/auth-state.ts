/**
 * Etat d'authentification Baileys stocke dans PostgreSQL
 * (remplace useMultiFileAuthState / l'ancien stockage MongoDB).
 *
 * - creds : colonne JSON de WaSession
 * - cles Signal : table WaAuthKey (une ligne par cle), ecrites par lots
 *   via INSERT ... ON CONFLICT, dans l'ordre d'arrivee (file d'ecriture par session).
 * - tout est chiffre au repos (AES-256-GCM, cle derivee de APP_SECRET) ; les valeurs
 *   anterieures non chiffrees restent lisibles et sont rechiffrees a la prochaine ecriture.
 *   Changer APP_SECRET rend les sessions existantes illisibles (il faut les relier).
 */
import {
  BufferJSON,
  initAuthCreds,
  proto,
  type AuthenticationCreds,
  type AuthenticationState,
  type SignalDataTypeMap,
} from "baileys"
import { env } from "../../config/env.js"
import { decryptJson, encryptJson } from "../../infra/crypto.js"
import { Prisma, prisma } from "../../infra/prisma.js"

const PURPOSE = "wa-auth-state"
const toJson = (value: unknown) => JSON.parse(JSON.stringify(value, BufferJSON.replacer))
/** Valeur Baileys -> JSON chiffre (stockable en jsonb) */
const seal = (value: unknown) => encryptJson(env.APP_SECRET, PURPOSE, toJson(value)) as unknown as Prisma.InputJsonValue
/** JSON stocke (chiffre ou ancien format en clair) -> valeur Baileys */
const fromJson = <T>(value: unknown): T =>
  JSON.parse(JSON.stringify(decryptJson(env.APP_SECRET, PURPOSE, value)), BufferJSON.reviver) as T


export async function usePostgresAuthState(sessionId: string) {
  const row = await prisma.waSession.findUnique({ where: { id: sessionId }, select: { creds: true } })
  const creds: AuthenticationCreds = row?.creds ? fromJson<AuthenticationCreds>(row.creds) : initAuthCreds()

  // File d'ecriture : garantit l'ordre des ecritures pour cette session
  let queue: Promise<unknown> = Promise.resolve()
  const enqueue = <T>(fn: () => Promise<T>): Promise<T> => {
    const next = queue.then(fn, fn)
    queue = next.catch(() => undefined)
    return next
  }

  const state: AuthenticationState = {
    creds,
    keys: {
      get: async <T extends keyof SignalDataTypeMap>(type: T, ids: string[]) => {
        const rows = await prisma.waAuthKey.findMany({
          where: { sessionId, type, keyId: { in: ids } },
          select: { keyId: true, value: true },
        })
        const result: { [id: string]: SignalDataTypeMap[T] } = {}
        for (const r of rows) {
          let value = fromJson<SignalDataTypeMap[T]>(r.value)
          if (type === "app-state-sync-key" && value) {
            value = proto.Message.AppStateSyncKeyData.fromObject(value as object) as unknown as SignalDataTypeMap[T]
          }
          result[r.keyId] = value
        }
        return result
      },
      set: async (data) => {
        const upserts: { type: string; id: string; value: unknown }[] = []
        const deletes: { type: string; id: string }[] = []
        for (const [type, entries] of Object.entries(data)) {
          for (const [id, value] of Object.entries(entries ?? {})) {
            if (value) upserts.push({ type, id, value: seal(value) })
            else deletes.push({ type, id })
          }
        }
        await enqueue(async () => {
          if (upserts.length > 0) {
            await prisma.$executeRaw`
              INSERT INTO "WaAuthKey" ("sessionId", "type", "keyId", "value")
              SELECT ${sessionId}, x.type, x.id, x.value
              FROM jsonb_to_recordset(${JSON.stringify(upserts)}::jsonb) AS x(type text, id text, value jsonb)
              ON CONFLICT ("sessionId", "type", "keyId") DO UPDATE SET "value" = EXCLUDED."value"`
          }
          for (const d of deletes) {
            await prisma.waAuthKey.deleteMany({ where: { sessionId, type: d.type, keyId: d.id } })
          }
        })
      },
      clear: async () => {
        await enqueue(() => prisma.waAuthKey.deleteMany({ where: { sessionId } }))
      },
    },
  }

  const saveCreds = () =>
    enqueue(() => prisma.waSession.update({ where: { id: sessionId }, data: { creds: seal(state.creds) } }))

  return { state, saveCreds, flush: () => enqueue(async () => undefined) }
}

/** Supprime les credentials d'une session (apres deconnexion du telephone). */
export async function clearAuthState(sessionId: string) {
  await prisma.$transaction([
    prisma.waAuthKey.deleteMany({ where: { sessionId } }),
    prisma.waSession.updateMany({ where: { id: sessionId }, data: { creds: Prisma.DbNull } }),
  ])
}
