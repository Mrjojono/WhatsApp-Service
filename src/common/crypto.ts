import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto"

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex")

export const hmacSha256 = (secret: string, value: string) => createHmac("sha256", secret).update(value).digest("hex")

export const randomToken = (bytes = 24) => randomBytes(bytes).toString("hex")

/** Comparaison en temps constant (evite les attaques temporelles). */
export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  if (ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}

// ─── Chiffrement des donnees sensibles au repos (AES-256-GCM) ──────────

export interface Encrypted {
  enc: "aes-256-gcm:v1"
  iv: string
  tag: string
  data: string
}

const keyCache = new Map<string, Buffer>()
function deriveKey(secret: string, purpose: string): Buffer {
  const id = `${purpose}:${secret}`
  let key = keyCache.get(id)
  if (!key) {
    key = Buffer.from(hkdfSync("sha256", secret, "whatsapp-service", purpose, 32))
    keyCache.set(id, key)
  }
  return key
}

/** Chiffre une valeur JSON-serialisable. */
export function encryptJson(secret: string, purpose: string, value: unknown): Encrypted {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", deriveKey(secret, purpose), iv)
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()])
  return { enc: "aes-256-gcm:v1", iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") }
}

export const isEncrypted = (value: unknown): value is Encrypted =>
  !!value && typeof value === "object" && (value as Encrypted).enc === "aes-256-gcm:v1"

/** Dechiffre ; une valeur non chiffree (donnees anterieures) est retournee telle quelle. */
export function decryptJson<T = unknown>(secret: string, purpose: string, value: unknown): T {
  if (!isEncrypted(value)) return value as T
  const decipher = createDecipheriv("aes-256-gcm", deriveKey(secret, purpose), Buffer.from(value.iv, "base64"))
  decipher.setAuthTag(Buffer.from(value.tag, "base64"))
  const plain = Buffer.concat([decipher.update(Buffer.from(value.data, "base64")), decipher.final()])
  return JSON.parse(plain.toString("utf8")) as T
}
