/**
 * Version de WhatsApp Web annoncee par le socket. La version embarquee dans Baileys
 * devient vite obsolete (WhatsApp refuse alors la connexion : "Connection Failure").
 * On recupere la version courante, mise en cache 6 h ; en cas d'echec, version par defaut.
 */
import { fetchLatestWaWebVersion } from "baileys"
import { HOUR_MS } from "../../common/dates.js"
import { errorMessage } from "../../common/errors.js"
import { logger } from "../../infra/logger.js"

type Version = [number, number, number]

const TTL_MS = 6 * HOUR_MS
let cached: { version: Version; at: number } | null = null

export async function waVersion(): Promise<Version | undefined> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.version
  try {
    const { version } = await fetchLatestWaWebVersion({ signal: AbortSignal.timeout(10_000) })
    cached = { version: version as Version, at: Date.now() }
    return cached.version
  } catch (err) {
    logger.warn({ module: "sessions", err: errorMessage(err) }, "Version WhatsApp Web indisponible, version par defaut de Baileys")
    return cached?.version
  }
}
