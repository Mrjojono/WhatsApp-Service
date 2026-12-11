/**
 * Client HTTP de la CLI. Configuration (par ordre de priorite) :
 * options --url/--key > variables WSVC_URL/WSVC_API_KEY > ~/.config/wsvc/config.json (wsvc login)
 */
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import path from "node:path"

export interface CliConfig {
  url: string
  key: string
  tenantId?: string
}

const CONFIG_DIR = path.join(process.env.XDG_CONFIG_HOME || path.join(homedir(), ".config"), "wsvc")
export const CONFIG_FILE = path.join(CONFIG_DIR, "config.json")

export function readSavedConfig(): Partial<CliConfig> {
  if (!existsSync(CONFIG_FILE)) return {}
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, "utf8"))
  } catch {
    return {}
  }
}

export function saveConfig(cfg: CliConfig) {
  mkdirSync(CONFIG_DIR, { recursive: true })
  writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2))
  chmodSync(CONFIG_FILE, 0o600) // contient une cle secrete
}

export function clearConfig() {
  rmSync(CONFIG_FILE, { force: true })
}

export function resolveConfig(opts: { url?: string; key?: string; tenant?: string }): CliConfig {
  const saved = readSavedConfig()
  const url = (opts.url ?? process.env.WSVC_URL ?? saved.url ?? "http://localhost:3000").replace(/\/$/, "")
  const key = opts.key ?? process.env.WSVC_API_KEY ?? saved.key ?? ""
  return { url, key, tenantId: opts.tenant ?? process.env.WSVC_TENANT ?? saved.tenantId }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: unknown,
  ) {
    super(message)
  }
}

export class Client {
  constructor(private cfg: CliConfig) {}

  get baseUrl() {
    return this.cfg.url
  }

  private headers(extra: Record<string, string> = {}) {
    if (!this.cfg.key) throw new Error("Aucune cle API : lancez `wsvc login` ou definissez WSVC_API_KEY")
    return {
      "X-API-Key": this.cfg.key,
      ...(this.cfg.tenantId ? { "X-Tenant-Id": this.cfg.tenantId } : {}),
      ...extra,
    }
  }

  /** Requete brute : retourne l'enveloppe { success, data, meta }. */
  async raw<T = any>(
    method: string,
    pathname: string,
    body?: unknown,
    query?: Record<string, unknown>,
  ): Promise<{ data: T; meta?: Record<string, any> }> {
    const url = new URL(this.cfg.url + pathname)
    for (const [k, v] of Object.entries(query ?? {})) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v))
    }
    const res = await fetch(url, {
      method,
      headers: this.headers(body !== undefined ? { "Content-Type": "application/json" } : {}),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }).catch((err: Error) => {
      throw new Error(`Impossible de joindre ${this.cfg.url} (${err.message})`)
    })
    const text = await res.text()
    let data: any = text
    try {
      data = text ? JSON.parse(text) : {}
    } catch {
      /* reponse non JSON */
    }
    if (!res.ok) throw apiError(res, data)
    return data
  }

  /** Requete : retourne directement `data`. */
  async request<T = any>(method: string, pathname: string, body?: unknown, query?: Record<string, unknown>): Promise<T> {
    return (await this.raw<T>(method, pathname, body, query)).data
  }

  get = <T = any>(p: string, query?: Record<string, unknown>) => this.request<T>("GET", p, undefined, query)
  post = <T = any>(p: string, body: unknown = {}) => this.request<T>("POST", p, body)
  patch = <T = any>(p: string, body: unknown) => this.request<T>("PATCH", p, body)
  del = <T = any>(p: string) => this.request<T>("DELETE", p)

  async upload(filePath: string): Promise<{ id: string; mimeType: string; fileName: string }> {
    const buffer = readFileSync(filePath)
    const form = new FormData()
    form.append("file", new Blob([buffer], { type: guessMime(filePath) }), path.basename(filePath))
    const res = await fetch(`${this.cfg.url}/api/v1/media`, { method: "POST", headers: this.headers(), body: form })
    const data: any = await res.json().catch(() => ({}))
    if (!res.ok) throw apiError(res, data)
    return data.data
  }

  /** Flux SSE : appelle onEvent pour chaque evenement jusqu'a interruption. */
  async stream(pathname: string, onEvent: (event: string, data: any) => void) {
    const res = await fetch(this.cfg.url + pathname, { headers: this.headers({ Accept: "text/event-stream" }) })
    if (!res.ok || !res.body) throw new ApiError(`Flux indisponible (HTTP ${res.status})`, res.status, null)
    const decoder = new TextDecoder()
    let buffer = ""
    for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
      buffer += decoder.decode(chunk, { stream: true })
      let idx
      while ((idx = buffer.indexOf("\n\n")) >= 0) {
        const raw = buffer.slice(0, idx)
        buffer = buffer.slice(idx + 2)
        let event = "message"
        let data = ""
        for (const line of raw.split("\n")) {
          if (line.startsWith("event: ")) event = line.slice(7)
          else if (line.startsWith("data: ")) data += line.slice(6)
        }
        if (data) onEvent(event, JSON.parse(data))
      }
    }
  }
}

/** Erreur lisible a partir de { success: false, error: { code, message, requestId, details } } */
function apiError(res: Response, body: any) {
  const e = body?.error
  const message = typeof e === "object" && e ? e.message : (e ?? res.statusText)
  const details = Array.isArray(e?.details)
    ? "\n" + e.details.map((d: { path?: string; message: string }) => `  - ${d.path ? `${d.path}: ` : ""}${d.message}`).join("\n")
    : ""
  const ref = e?.requestId ? ` [${e.code} · ${e.requestId}]` : ""
  return new ApiError(`${message} (HTTP ${res.status})${ref}${details}`, res.status, body)
}

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".ogg": "audio/ogg",
  ".opus": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".csv": "text/csv",
  ".zip": "application/zip",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
}

export function guessMime(file: string) {
  return MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream"
}
