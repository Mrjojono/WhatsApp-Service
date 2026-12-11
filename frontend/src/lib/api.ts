/**
 * Client de l'API. Le dashboard est servi par le backend : meme origine, pas de CORS.
 * (VITE_API_URL permet de pointer vers un autre serveur si besoin.)
 */
import type {
  ApiKey,
  ButtonDef,
  Contact,
  Conversation,
  LiveEvent,
  Me,
  Media,
  Message,
  Session,
  Stats,
  Tenant,
  Webhook,
  WebhookDelivery,
} from "./types"

export const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "")
const KEY_STORAGE = "ws_api_key"
const TENANT_STORAGE = "ws_acting_tenant"

export const credentials = {
  get key() {
    return typeof localStorage === "undefined" ? "" : (localStorage.getItem(KEY_STORAGE) ?? "")
  },
  set key(v: string) {
    if (v) localStorage.setItem(KEY_STORAGE, v)
    else localStorage.removeItem(KEY_STORAGE)
  },
  /** Admin : tenant au nom duquel on agit (en-tete X-Tenant-Id) */
  get actingTenant() {
    return typeof localStorage === "undefined" ? "" : (localStorage.getItem(TENANT_STORAGE) ?? "")
  },
  set actingTenant(v: string) {
    if (v) localStorage.setItem(TENANT_STORAGE, v)
    else localStorage.removeItem(TENANT_STORAGE)
  },
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

function headers(extra: Record<string, string> = {}): Record<string, string> {
  const h: Record<string, string> = { "X-API-Key": credentials.key, ...extra }
  if (credentials.actingTenant) h["X-Tenant-Id"] = credentials.actingTenant
  return h
}

type Query = Record<string, string | number | boolean | undefined | null>

function qs(query?: Query) {
  if (!query) return ""
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v))
  const s = p.toString()
  return s ? `?${s}` : ""
}

async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}${qs(query)}`, {
      method,
      headers: headers(body !== undefined ? { "Content-Type": "application/json" } : {}),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError("Serveur injoignable", 0)
  }
  const text = await res.text()
  let data: any = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    /* reponse non JSON (proxy, page d'erreur) */
  }
  if (!res.ok) {
    const details = Array.isArray(data?.details) ? data.details.map((d: any) => d.message).join(", ") : ""
    throw new ApiError((data?.error ?? `Erreur HTTP ${res.status}`) + (details ? ` : ${details}` : ""), res.status, data)
  }
  return data as T
}

const get = <T>(p: string, q?: Query) => request<T>("GET", p, undefined, q)
const post = <T>(p: string, b: unknown = {}) => request<T>("POST", p, b)
const patch = <T>(p: string, b: unknown) => request<T>("PATCH", p, b)
const del = <T>(p: string) => request<T>("DELETE", p)
const enc = encodeURIComponent

export interface SendInput {
  to: string
  text?: string
  type?: "text" | "image" | "video" | "audio" | "document" | "location"
  media?: { mediaId?: string; url?: string; fileName?: string; ptt?: boolean }
  location?: { latitude: number; longitude: number; name?: string }
  buttons?: ButtonDef[]
  footer?: string
  sessionId?: string
  scheduledAt?: string
}

export const api = {
  health: () => get<{ status: string; uptime: number }>("/health"),
  ready: () => get<{ status: string; checks: Record<string, string> }>("/ready").catch((e: ApiError) => e.data),
  me: () => get<Me>("/api/v1/me"),
  stats: (days = 14, admin = false) => get<Stats>(admin ? "/api/admin/stats" : "/api/v1/stats", { days }),

  sessions: {
    list: (all = false) => get<{ sessions: Session[] }>(all ? "/api/admin/sessions" : "/api/v1/sessions"),
    get: (id: string) => get<{ session: Session }>(`/api/v1/sessions/${enc(id)}`),
    create: (name: string, pairingPhone?: string) => post<{ session: Session }>("/api/v1/sessions", { name, pairingPhone }),
    rename: (id: string, name: string) => patch<{ session: Session }>(`/api/v1/sessions/${enc(id)}`, { name }),
    action: (id: string, action: "start" | "stop" | "logout", admin = false) =>
      post<{ session: Session }>(admin ? `/api/admin/sessions/${enc(id)}/${action}` : `/api/v1/sessions/${enc(id)}/${action}`),
    remove: (id: string) => del<{ success: boolean }>(`/api/v1/sessions/${enc(id)}`),
  },

  messages: {
    send: (input: SendInput) => post<{ message: Message; duplicate: boolean }>("/api/v1/messages", input),
    broadcast: (input: Omit<SendInput, "to"> & { to?: string[]; tags?: string[]; contactIds?: string[] }) =>
      post<{ broadcastId: string; total: number; invalid: string[]; status: string }>("/api/v1/messages/broadcast", input),
    list: (q: Query) => get<{ messages: Message[]; total: number; page: number; totalPages: number }>("/api/v1/messages", q),
    get: (id: string) => get<{ message: Message }>(`/api/v1/messages/${enc(id)}`),
    cancel: (id: string) => post<{ message: Message }>(`/api/v1/messages/${enc(id)}/cancel`),
    retry: (id: string) => post<{ message: Message }>(`/api/v1/messages/${enc(id)}/retry`),
    broadcastSummary: (id: string) => get<{ total: number; byStatus: Record<string, number> }>(`/api/v1/broadcasts/${enc(id)}`),
    cancelBroadcast: (id: string) => post<{ cancelled: number }>(`/api/v1/broadcasts/${enc(id)}/cancel`),
  },

  conversations: {
    list: (q?: string, limit = 40, offset = 0) =>
      get<{ conversations: Conversation[] }>("/api/v1/conversations", { q, limit, offset }),
    thread: (chatId: string, before?: string, limit = 50) =>
      get<{ messages: Message[]; hasMore: boolean }>(`/api/v1/conversations/${enc(chatId)}/messages`, { before, limit }),
  },

  media: {
    async upload(file: File): Promise<{ media: Media }> {
      const form = new FormData()
      form.append("file", file, file.name)
      const res = await fetch(`${API_URL}/api/v1/media`, { method: "POST", headers: headers(), body: form })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new ApiError(data.error ?? `Erreur HTTP ${res.status}`, res.status, data)
      return data
    },
    /** URL authentifiee -> blob local (pour afficher un media dans le navigateur) */
    async blobUrl(id: string): Promise<string> {
      const res = await fetch(`${API_URL}/api/v1/media/${enc(id)}`, { headers: headers() })
      if (!res.ok) throw new ApiError("Média indisponible", res.status)
      return URL.createObjectURL(await res.blob())
    },
  },

  contacts: {
    list: (q: Query) => get<{ contacts: Contact[]; total: number; page: number; totalPages: number }>("/api/v1/contacts", q),
    tags: () => get<{ tags: Array<{ tag: string; count: number }> }>("/api/v1/contacts/tags"),
    save: (c: { name: string; phone: string; tags?: string[]; notes?: string | null }) =>
      post<{ contact: Contact }>("/api/v1/contacts", c),
    update: (id: string, c: Partial<Contact>) => patch<{ contact: Contact }>(`/api/v1/contacts/${enc(id)}`, c),
    remove: (id: string) => del(`/api/v1/contacts/${enc(id)}`),
    importCsv: (csv: string) => post<{ created: number; updated: number; errors: string[] }>("/api/v1/contacts/import", { csv }),
  },

  webhooks: {
    list: () => get<{ webhooks: Webhook[] }>("/api/v1/webhooks"),
    get: (id: string) => get<{ webhook: Webhook }>(`/api/v1/webhooks/${enc(id)}`),
    create: (w: { url: string; events: string[]; description?: string }) => post<{ webhook: Webhook }>("/api/v1/webhooks", w),
    update: (id: string, w: Partial<Webhook>) => patch<{ webhook: Webhook }>(`/api/v1/webhooks/${enc(id)}`, w),
    remove: (id: string) => del(`/api/v1/webhooks/${enc(id)}`),
    rotate: (id: string) => post<{ webhook: Webhook }>(`/api/v1/webhooks/${enc(id)}/rotate-secret`),
    test: (id: string) =>
      post<{ success: boolean; status: number | null; error: string | null; durationMs: number }>(`/api/v1/webhooks/${enc(id)}/test`),
    deliveries: (id: string, status?: string) =>
      get<{ deliveries: WebhookDelivery[] }>(`/api/v1/webhooks/${enc(id)}/deliveries`, { status, limit: 100 }),
    redeliver: (deliveryId: string) => post(`/api/v1/webhooks/deliveries/${enc(deliveryId)}/redeliver`),
  },

  apiKeys: {
    list: (all = false) => get<{ apiKeys: ApiKey[] }>(all ? "/api/admin/api-keys" : "/api/v1/api-keys"),
    create: (label: string, opts: { tenantId?: string; expiresAt?: string | null } = {}) =>
      post<{ apiKey: string; key: ApiKey; warning: string }>(
        opts.tenantId ? "/api/admin/api-keys" : "/api/v1/api-keys",
        { label, tenantId: opts.tenantId, expiresAt: opts.expiresAt || undefined },
      ),
    update: (id: string, data: { active?: boolean; label?: string }, admin = false) =>
      patch(admin ? `/api/admin/api-keys/${enc(id)}` : `/api/v1/api-keys/${enc(id)}`, data),
    remove: (id: string, admin = false) => del(admin ? `/api/admin/api-keys/${enc(id)}` : `/api/v1/api-keys/${enc(id)}`),
  },

  tenants: {
    list: () => get<{ tenants: Tenant[] }>("/api/admin/tenants"),
    create: (t: { name: string; maxSessions?: number | null }) => post<{ tenant: Tenant }>("/api/admin/tenants", t),
    update: (id: string, t: Partial<Pick<Tenant, "name" | "status" | "maxSessions" | "storeIncomingMedia">>) =>
      patch<{ tenant: Tenant }>(`/api/admin/tenants/${enc(id)}`, t),
    remove: (id: string) => del(`/api/admin/tenants/${enc(id)}`),
  },

  /**
   * Flux temps reel (SSE via fetch, pour envoyer l'en-tete X-API-Key).
   * Reconnexion automatique ; retourne une fonction d'arret.
   */
  subscribe(onEvent: (e: LiveEvent) => void, onStatus?: (connected: boolean) => void): () => void {
    let stopped = false
    let controller: AbortController | null = null
    let retry = 1000

    const run = async () => {
      while (!stopped) {
        controller = new AbortController()
        try {
          const res = await fetch(`${API_URL}/api/v1/events`, { headers: headers(), signal: controller.signal })
          if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
          onStatus?.(true)
          retry = 1000
          const reader = res.body.getReader()
          const decoder = new TextDecoder()
          let buffer = ""
          for (;;) {
            const { value, done } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            let idx
            while ((idx = buffer.indexOf("\n\n")) >= 0) {
              const chunk = buffer.slice(0, idx)
              buffer = buffer.slice(idx + 2)
              const data = chunk
                .split("\n")
                .filter((l) => l.startsWith("data: "))
                .map((l) => l.slice(6))
                .join("")
              const isReady = chunk.includes("event: ready")
              if (data && !isReady) {
                try {
                  onEvent(JSON.parse(data))
                } catch {
                  /* evenement illisible */
                }
              }
            }
          }
        } catch {
          /* coupure : on reessaie */
        }
        onStatus?.(false)
        if (stopped) break
        await new Promise((r) => setTimeout(r, retry))
        retry = Math.min(retry * 2, 30_000)
      }
    }
    void run()
    return () => {
      stopped = true
      controller?.abort()
    }
  },
}
