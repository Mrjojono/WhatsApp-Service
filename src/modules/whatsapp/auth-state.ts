/**
 * Etat d'authentification Baileys stocke dans PostgreSQL.
 *
 * - creds : colonne JSON de WaSession ; cles Signal : table WaAuthKey (une ligne par cle) ;
 * - ecritures en file par session (ordre garanti), par lots transactionnels ;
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
import { decryptJson, encryptJson } from "../../common/crypto.js"
import { asJson } from "../../infra/prisma.js"
import { authStateRepository, type KeyRow } from "./auth-state.repository.js"

const PURPOSE = "wa-auth-state"

/** Valeur Baileys -> JSON chiffre */
const seal = (value: unknown) => asJson(encryptJson(env.APP_SECRET, PURPOSE, JSON.parse(JSON.stringify(value, BufferJSON.replacer))))
/** JSON stocke (chiffre ou ancien format en clair) -> valeur Baileys */
const unseal = <T>(value: unknown): T => JSON.parse(JSON.stringify(decryptJson(env.APP_SECRET, PURPOSE, value)), BufferJSON.reviver) as T

/** File d'ecriture sequentielle : les operations s'executent dans l'ordre d'arrivee. */
function serialQueue() {
  let tail: Promise<unknown> = Promise.resolve()
  return <T>(fn: () => Promise<T>): Promise<T> => {
    const next = tail.then(fn, fn)
    tail = next.catch(() => undefined)
    return next
  }
}

function decodeKey<T extends keyof SignalDataTypeMap>(type: T, stored: unknown): SignalDataTypeMap[T] {
  const value = unseal<SignalDataTypeMap[T]>(stored)
  if (type === "app-state-sync-key" && value) {
    return proto.Message.AppStateSyncKeyData.fromObject(value as object) as unknown as SignalDataTypeMap[T]
  }
  return value
}

export async function usePostgresAuthState(sessionId: string) {
  const stored = await authStateRepository.findCreds(sessionId)
  const creds: AuthenticationCreds = stored ? unseal<AuthenticationCreds>(stored) : initAuthCreds()
  const enqueue = serialQueue()

  const state: AuthenticationState = {
    creds,
    keys: {
      get: async <T extends keyof SignalDataTypeMap>(type: T, ids: string[]) => {
        const rows = await authStateRepository.findKeys(sessionId, type, ids)
        return Object.fromEntries(rows.map((r) => [r.keyId, decodeKey(type, r.value)])) as { [id: string]: SignalDataTypeMap[T] }
      },
      set: async (data) => {
        const upserts: KeyRow[] = []
        const deletes: Array<Omit<KeyRow, "value">> = []
        for (const [type, entries] of Object.entries(data)) {
          for (const [keyId, value] of Object.entries(entries ?? {})) {
            if (value) upserts.push({ type, keyId, value: seal(value) })
            else deletes.push({ type, keyId })
          }
        }
        if (upserts.length || deletes.length) await enqueue(() => authStateRepository.writeKeys(sessionId, upserts, deletes))
      },
      clear: async () => {
        await enqueue(() => authStateRepository.clearKeys(sessionId))
      },
    },
  }

  const saveCreds = () => enqueue(() => authStateRepository.saveCreds(sessionId, seal(state.creds)))

  return { state, saveCreds, flush: () => enqueue(async () => undefined) }
}

/** Supprime les credentials d'une session (apres deconnexion du telephone). */
export const clearAuthState = (sessionId: string) => authStateRepository.clearAll(sessionId)
