/**
 * Protection SSRF : les URLs fournies par les clients (webhooks, medias a telecharger)
 * ne doivent pas viser le reseau interne, sauf si ALLOW_PRIVATE_URLS est actif.
 */
import { lookup } from "node:dns/promises"
import net from "node:net"
import { env } from "../config/env.js"
import { badRequest } from "../common/errors.js"

export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number)
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    )
  }
  const v6 = ip.toLowerCase()
  if (v6.startsWith("::ffff:")) return isPrivateIp(v6.slice(7))
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80")
}

/** Verifie qu'une URL est http(s) et (sauf autorisation) ne resout pas vers une IP privee. */
export async function assertPublicUrl(raw: string, allowPrivate = env.ALLOW_PRIVATE_URLS): Promise<URL> {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw badRequest(`URL invalide : ${raw}`)
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw badRequest("Seules les URLs http(s) sont acceptees")
  }
  if (allowPrivate) return url

  const host = url.hostname.replace(/^\[|\]$/g, "")
  const addresses = net.isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((a) => a.address)
  if (addresses.length === 0) throw badRequest(`Impossible de resoudre ${host}`)
  if (addresses.some(isPrivateIp)) {
    throw badRequest("Les URLs vers un reseau prive sont interdites (ALLOW_PRIVATE_URLS=false)")
  }
  return url
}

/** Telecharge une URL publique avec une limite de taille. */
export async function fetchLimited(raw: string, maxBytes: number): Promise<{ buffer: Buffer; mimeType: string }> {
  const url = await assertPublicUrl(raw)
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000), redirect: "follow" })
  if (!res.ok || !res.body) throw new Error(`Telechargement impossible (${res.status}) : ${raw}`)
  const declared = Number(res.headers.get("content-length") || 0)
  if (declared > maxBytes) throw new Error(`Fichier trop volumineux (${declared} octets)`)

  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.length
    if (size > maxBytes) throw new Error(`Fichier trop volumineux (> ${maxBytes} octets)`)
    chunks.push(Buffer.from(chunk))
  }
  return {
    buffer: Buffer.concat(chunks),
    mimeType: (res.headers.get("content-type") || "application/octet-stream").split(";")[0].trim(),
  }
}
