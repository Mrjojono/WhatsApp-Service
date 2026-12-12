/** Liens publics signes (HMAC + expiration) : telechargement d'un media sans cle API (webhooks). */
import { env } from "../../config/env.js"
import { hmacSha256, safeEqual } from "../../common/crypto.js"
import { DAY_MS } from "../../common/dates.js"

const DEFAULT_TTL_SECONDS = (7 * DAY_MS) / 1000

const signature = (id: string, exp: number) => hmacSha256(env.APP_SECRET, `${id}.${exp}`)

export function signedMediaUrl(id: string, ttlSeconds = DEFAULT_TTL_SECONDS) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  return `${env.PUBLIC_URL}/media/${id}?exp=${exp}&sig=${signature(id, exp)}`
}

export function verifyMediaSignature(id: string, exp: number, sig: string) {
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false
  return safeEqual(signature(id, exp), sig)
}
