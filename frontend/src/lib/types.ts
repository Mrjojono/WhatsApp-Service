export type SessionStatus = "starting" | "qr" | "connected" | "reconnecting" | "disconnected" | "logged_out"

export interface Session {
  id: string
  tenantId: string
  tenantName?: string
  name: string
  status: SessionStatus
  desiredState: "running" | "stopped"
  running: boolean
  phoneNumber: string | null
  pushName: string | null
  linked: boolean
  lastDisconnectReason: string | null
  connectedAt: string | null
  pairingCode: string | null
  qrCode?: string | null
  qrRaw?: string | null
  hasQr?: boolean
  createdAt: string
  updatedAt: string
}

export interface Media {
  id: string
  mimeType: string
  fileName: string | null
  size: number
  origin: string
  url: string
}

export interface Message {
  id: string
  sessionId: string | null
  direction: "incoming" | "outgoing"
  chatId: string
  from: string | null
  to: string | null
  participant: string | null
  pushName: string | null
  type: string
  body: string
  payload: Record<string, any> | null
  media: Media | null
  status: string
  error: string | null
  attempts: number
  externalId: string | null
  broadcastId: string | null
  scheduledAt: string | null
  sentAt: string | null
  deliveredAt: string | null
  readAt: string | null
  createdAt: string
}

export interface Paged<T> {
  total: number
  page: number
  totalPages: number
  messages?: T[]
  contacts?: T[]
}

export interface Conversation {
  chatId: string
  name: string | null
  contactName: string | null
  pushName: string | null
  isGroup: boolean
  unanswered: number
  lastMessage: Pick<Message, "id" | "body" | "type" | "direction" | "status" | "createdAt">
}

export interface Contact {
  id: string
  name: string
  phone: string
  tags: string[]
  notes: string | null
  createdAt: string
}

export interface Webhook {
  id: string
  url: string
  description: string | null
  events: string[]
  active: boolean
  secret?: string
  last24h?: { success: number; failed: number; pending: number }
  createdAt: string
}

export interface WebhookDelivery {
  id: string
  event: string
  payload: unknown
  status: "pending" | "success" | "failed"
  attempts: number
  responseCode: number | null
  lastError: string | null
  durationMs: number | null
  createdAt: string
}

export interface ApiKey {
  id: string
  label: string
  keyPrefix: string | null
  tenantId: string
  tenantName?: string
  active: boolean
  expired: boolean
  lastUsed: string | null
  expiresAt: string | null
  createdAt: string
}

export interface Tenant {
  id: string
  name: string
  status: "active" | "suspended"
  maxSessions: number | null
  storeIncomingMedia: boolean
  isSystem: boolean
  counts: { apiKeys: number; sessions: number; messages: number; contacts: number; webhooks: number }
  createdAt: string
}

export interface Stats {
  totals: { messages: number; contacts: number; sessions: number; failedWebhookDeliveries24h: number }
  periodDays: number
  messagesByStatus: Record<string, number>
  sessionsByStatus: Record<string, number>
  daily: Array<{ date: string; outgoing: number; incoming: number }>
  tenants?: number
}

export interface Me {
  isAdmin: boolean
  apiKeyId: string | null
  tenant: { id: string; name: string; status: string; maxSessions: number | null; storeIncomingMedia: boolean }
}

export interface ButtonDef {
  type?: "quick_reply" | "cta_url" | "cta_call" | "cta_copy"
  id?: string
  text: string
  url?: string
  phoneNumber?: string
  copyCode?: string
}

export interface LiveEvent {
  event: string
  tenantId: string
  timestamp: string
  data: Record<string, any>
}
