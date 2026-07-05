const API_BASE = ""

function getKey(): string {
  if (typeof localStorage === "undefined") return ""
  return localStorage.getItem("ws_api_key") || ""
}

export function setApiKey(key: string) {
  localStorage.setItem("ws_api_key", key)
}

export function getApiKey(): string {
  return getKey()
}

export function clearApiKey() {
  localStorage.removeItem("ws_api_key")
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": getKey(),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await res.json()

  if (!res.ok) {
    throw new ApiError(data.error || data.message || "Erreur inconnue", res.status, data)
  }

  return data as T
}

export class ApiError extends Error {
  status: number
  data: unknown
  constructor(message: string, status: number, data?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = data
  }
}

// ─── Health ───────────────────────────────────────────────────────
export function health() {
  return request<{ status: string; uptime: number }>("GET", "/health")
}

// ─── Tenants ──────────────────────────────────────────────────────
export function listTenants() {
  return request<{ tenants: any[] }>("GET", "/api/admin/tenants")
}

export function createTenant(name: string) {
  return request<{ success: boolean; tenant: any }>("POST", "/api/admin/tenants", { name })
}

// ─── API Keys ─────────────────────────────────────────────────────
export function listApiKeys() {
  return request<{ apiKeys: any[] }>("GET", "/api/admin/api-keys")
}

export function createApiKey(tenantId: string, label?: string) {
  return request<{ success: boolean; apiKey: string; id: string; warning: string }>(
    "POST",
    "/api/admin/api-keys",
    { tenantId, label },
  )
}

// ─── Sessions ─────────────────────────────────────────────────────
export function startSession(sessionId?: string) {
  return request<{
    sessionId: string
    qrCode?: string
    status: string
    message: string
  }>("POST", "/api/v1/sessions/start", { sessionId })
}

export function listSessions() {
  return request<{ sessions: any[] }>("GET", "/api/v1/sessions")
}

export function stopSession(sessionId: string) {
  return request<{ success: boolean; message: string }>(
    "POST",
    "/api/v1/sessions/stop",
    { sessionId },
  )
}

export function getSessionQR(sessionId: string) {
  return request<{
    sessionId: string
    status: string
    phoneNumber?: string
    qrCode?: string
    pairedAt?: string
  }>("GET", `/api/v1/sessions/qr?sessionId=${encodeURIComponent(sessionId)}`)
}

export interface ButtonDef {
  id?: string
  text: string
  type?: string
  url?: string
  phoneNumber?: string
  copyCode?: string
  sections?: Array<{ title?: string; rows: Array<{ id: string; title: string; description?: string }> }>
}

// ─── Messages ─────────────────────────────────────────────────────
export function sendMessage(to: string, text: string, type?: string, mediaUrl?: string, sessionId?: string, buttons?: ButtonDef[], footer?: string) {
  return request<{ success: boolean; messageId: string; status: string }>(
    "POST",
    "/api/v1/messages",
    { to, text, type, mediaUrl, sessionId, buttons, footer },
  )
}

export function listMessages(page = 1, limit = 50, direction?: string) {
  const dir = direction ? `&direction=${direction}` : ""
  return request<{ messages: any[]; total: number; page: number; totalPages: number }>(
    "GET",
    `/api/v1/messages?page=${page}&limit=${limit}${dir}`,
  )
}

export function listIncomingMessages(page = 1, limit = 50) {
  return listMessages(page, limit, "incoming")
}

export function sendScheduledMessage(to: string, text: string, scheduledAt: string, type?: string, mediaUrl?: string, sessionId?: string, buttons?: ButtonDef[], footer?: string) {
  return request<{ success: boolean; messageId: string; status: string }>(
    "POST",
    "/api/v1/messages",
    { to, text, type, mediaUrl, sessionId, scheduledAt, buttons, footer },
  )
}

export function broadcastMessage(to: string[], text: string, scheduledAt?: string, type?: string, mediaUrl?: string, sessionId?: string, buttons?: ButtonDef[], footer?: string) {
  return request<{ success: boolean; broadcastId: string; total: number; status: string }>(
    "POST",
    "/api/v1/messages/broadcast",
    { to, text, type, mediaUrl, sessionId, scheduledAt, buttons, footer },
  )
}

export function listScheduledMessages(page = 1, limit = 50) {
  return request<{ messages: any[]; total: number; page: number; totalPages: number }>(
    "GET",
    `/api/v1/messages/scheduled?page=${page}&limit=${limit}`,
  )
}

export function cancelScheduledMessage(id: string) {
  return request<{ success: boolean }>("DELETE", `/api/v1/messages/scheduled/${id}`)
}

// ─── Contacts ────────────────────────────────────────────────────
export function listContacts() {
  return request<{ contacts: any[] }>("GET", "/api/v1/contacts")
}

export function createContact(name: string, phone: string) {
  return request<{ success: boolean; contact: any }>("POST", "/api/v1/contacts", { name, phone })
}

export function deleteContact(id: string) {
  return request<{ success: boolean }>("DELETE", `/api/v1/contacts/${id}`)
}

export function searchContacts(q: string) {
  return request<{ contacts: any[] }>("GET", `/api/v1/contacts/search?q=${encodeURIComponent(q)}`)
}

// ─── Stats ────────────────────────────────────────────────────────
export function getStats() {
  return request<{ tenants: number; messages: number; activeSessions: number }>(
    "GET",
    "/api/admin/stats",
  )
}

export function getMyStats() {
  return request<{ messages: number; activeSessions: number }>(
    "GET",
    "/api/v1/stats",
  )
}

// ─── Webhooks ─────────────────────────────────────────────────────
export function listWebhooks() {
  return request<{ webhooks: any[] }>("GET", "/api/v1/webhooks")
}

export function createWebhook(url: string, secret?: string) {
  return request<{ success: boolean; webhook: any }>("POST", "/api/v1/webhooks", {
    url,
    events: ["message.received"],
    secret: secret || undefined,
  })
}

export function deleteWebhook(id: string) {
  return request<{ success: boolean }>("DELETE", `/api/v1/webhooks/${id}`)
}

export function testWebhook(id: string) {
  return request<{ success: boolean; status: number; statusText?: string }>(
    "POST",
    `/api/v1/webhooks/${id}/test`,
  )
}

// ─── Preferences ──────────────────────────────────────────────────
export function getPreferences(entityType: string, entityId: string) {
  return request<Record<string, unknown>>(
    "GET",
    `/api/v1/preferences/${entityType}/${entityId}`,
  )
}

export function updatePreference(
  entityType: string,
  entityId: string,
  key: string,
  value: unknown,
) {
  return request<{ success: boolean; preference: { key: string; value: unknown } }>(
    "PATCH",
    `/api/v1/preferences/${entityType}/${entityId}`,
    { key, value },
  )
}
