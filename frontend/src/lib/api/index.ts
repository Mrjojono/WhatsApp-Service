/**
 * Endpoints de l'API, regroupes par domaine.
 * Le dashboard est servi par le backend : meme origine, pas de CORS
 * (adresse du serveur : voir apiUrl() dans client.ts).
 */
import { apiUrl, ApiError, authHeaders, enc, http, requestWithMeta, upload, type Query } from "./client"
import { subscribe } from "./stream"
import type {
  ApiKey,
  AuditLog,
  ButtonDef,
  Contact,
  Conversation,
  CreatedApiKey,
  Me,
  Media,
  Message,
  PageMeta,
  Session,
  SessionEvent,
  SessionQr,
  Stats,
  Tenant,
  Usage,
  Webhook,
  WebhookDelivery,
  WebhookTestResult,
} from "./types"

export { apiDocsUrl, apiOrigin, apiUrl, ApiError, BUILD_API_URL, credentials } from "./client"

const { get, post, patch, del } = http
const paged = <T>(path: string, query: Query) => requestWithMeta<T[], PageMeta>("GET", path, { query })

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

export type BroadcastInput = Omit<SendInput, "to"> & { to?: string[]; tags?: string[]; contactIds?: string[] }
export type SessionAction = "connect" | "disconnect" | "logout"

export const api = {
  health: () => fetch(`${apiUrl()}/health`).then((r) => r.json() as Promise<{ status: string; uptime: number }>),
  ready: () => fetch(`${apiUrl()}/ready`).then((r) => r.json() as Promise<{ status: string; checks: Record<string, string> }>),
  me: () => get<Me>("/api/v1/me"),
  stats: (days = 14, admin = false) => get<Stats>(admin ? "/api/admin/stats" : "/api/v1/stats", { days }),
  usage: (from?: string, to?: string) => get<Usage>("/api/v1/usage", { from, to }),

  sessions: {
    list: (all = false) => get<Session[]>(all ? "/api/admin/sessions" : "/api/v1/sessions"),
    get: (id: string) => get<Session>(`/api/v1/sessions/${enc(id)}`),
    qr: (id: string) => get<SessionQr>(`/api/v1/sessions/${enc(id)}/qr`),
    events: (id: string, limit = 30) => get<SessionEvent[]>(`/api/v1/sessions/${enc(id)}/events`, { limit }),
    create: (name: string, pairingPhone?: string) => post<Session>("/api/v1/sessions", { name, pairingPhone }),
    rename: (id: string, name: string) => patch<Session>(`/api/v1/sessions/${enc(id)}`, { name }),
    action: (id: string, action: SessionAction, admin = false) =>
      post<Session>(admin ? `/api/admin/sessions/${enc(id)}/${action}` : `/api/v1/sessions/${enc(id)}/${action}`),
    remove: (id: string) => del<{ id: string; deleted: boolean }>(`/api/v1/sessions/${enc(id)}`),
  },

  messages: {
    async send(input: SendInput, idempotencyKey?: string) {
      const res = await requestWithMeta<Message, { duplicate: boolean }>("POST", "/api/v1/messages", {
        body: input,
        headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
      })
      return { message: res.data, duplicate: res.meta.duplicate }
    },
    broadcast: (input: BroadcastInput) =>
      post<{ broadcastId: string; total: number; invalid: string[]; status: string }>("/api/v1/messages/broadcast", input),
    list: (q: Query) => paged<Message>("/api/v1/messages", q),
    get: (id: string) => get<Message>(`/api/v1/messages/${enc(id)}`),
    cancel: (id: string) => post<Message>(`/api/v1/messages/${enc(id)}/cancel`),
    retry: (id: string) => post<Message>(`/api/v1/messages/${enc(id)}/retry`),
    broadcastSummary: (id: string) => get<{ total: number; byStatus: Record<string, number> }>(`/api/v1/broadcasts/${enc(id)}`),
    cancelBroadcast: (id: string) => post<{ cancelled: number }>(`/api/v1/broadcasts/${enc(id)}/cancel`),
  },

  conversations: {
    list: (q?: string, limit = 40, offset = 0) => get<Conversation[]>("/api/v1/conversations", { q, limit, offset }),
    async thread(chatId: string, before?: string, limit = 50) {
      const res = await requestWithMeta<Message[], { hasMore: boolean }>("GET", `/api/v1/conversations/${enc(chatId)}/messages`, {
        query: { before, limit },
      })
      return { messages: res.data, hasMore: res.meta.hasMore }
    },
  },

  media: {
    upload: (file: File) => upload<Media>("/api/v1/media", file),
    /** URL authentifiee -> blob local (pour afficher un media dans le navigateur) */
    async blobUrl(id: string): Promise<string> {
      const res = await fetch(`${apiUrl()}/api/v1/media/${enc(id)}`, { headers: authHeaders() })
      if (!res.ok) throw new ApiError("Média indisponible", res.status)
      return URL.createObjectURL(await res.blob())
    },
  },

  contacts: {
    list: (q: Query) => paged<Contact>("/api/v1/contacts", q),
    tags: () => get<Array<{ tag: string; count: number }>>("/api/v1/contacts/tags"),
    save: (c: { name: string; phone: string; tags?: string[]; notes?: string | null }) => post<Contact>("/api/v1/contacts", c),
    update: (id: string, c: Partial<Contact>) => patch<Contact>(`/api/v1/contacts/${enc(id)}`, c),
    remove: (id: string) => del(`/api/v1/contacts/${enc(id)}`),
    importCsv: (csv: string) => post<{ created: number; updated: number; errors: string[] }>("/api/v1/contacts/import", { csv }),
  },

  webhooks: {
    list: () => get<Webhook[]>("/api/v1/webhooks"),
    get: (id: string) => get<Webhook>(`/api/v1/webhooks/${enc(id)}`),
    create: (w: { url: string; events: string[]; description?: string }) => post<Webhook>("/api/v1/webhooks", w),
    update: (id: string, w: Partial<Webhook>) => patch<Webhook>(`/api/v1/webhooks/${enc(id)}`, w),
    remove: (id: string) => del(`/api/v1/webhooks/${enc(id)}`),
    rotate: (id: string) => post<Webhook>(`/api/v1/webhooks/${enc(id)}/rotate-secret`),
    test: (id: string) => post<WebhookTestResult>(`/api/v1/webhooks/${enc(id)}/test`),
    deliveries: (id: string, status?: string) =>
      get<WebhookDelivery[]>(`/api/v1/webhooks/${enc(id)}/deliveries`, { status, limit: 100 }),
    redeliver: (deliveryId: string) => post(`/api/v1/webhooks/deliveries/${enc(deliveryId)}/redeliver`),
  },

  apiKeys: {
    list: (all = false) => get<ApiKey[]>(all ? "/api/admin/api-keys" : "/api/v1/api-keys"),
    create: (label: string, opts: { tenantId?: string; expiresAt?: string | null } = {}) =>
      post<CreatedApiKey>(opts.tenantId ? "/api/admin/api-keys" : "/api/v1/api-keys", {
        label,
        tenantId: opts.tenantId,
        expiresAt: opts.expiresAt || undefined,
      }),
    update: (id: string, data: { active?: boolean; label?: string }, admin = false) =>
      patch(admin ? `/api/admin/api-keys/${enc(id)}` : `/api/v1/api-keys/${enc(id)}`, data),
    remove: (id: string, admin = false) => del(admin ? `/api/admin/api-keys/${enc(id)}` : `/api/v1/api-keys/${enc(id)}`),
  },

  tenants: {
    list: () => get<Tenant[]>("/api/admin/tenants"),
    create: (t: { name: string; maxSessions?: number | null }) => post<Tenant>("/api/admin/tenants", t),
    update: (id: string, t: Partial<Pick<Tenant, "name" | "status" | "maxSessions" | "storeIncomingMedia">>) =>
      patch<Tenant>(`/api/admin/tenants/${enc(id)}`, t),
    remove: (id: string) => del(`/api/admin/tenants/${enc(id)}`),
  },

  audit: {
    list: (q: { action?: string; tenantId?: string; page?: number; limit?: number }, admin = false) =>
      paged<AuditLog>(admin ? "/api/admin/audit-logs" : "/api/v1/audit-logs", q),
  },

  subscribe,
}
