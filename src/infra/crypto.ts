import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"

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
