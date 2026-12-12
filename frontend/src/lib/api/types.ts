/** Etats normalises d'une session (cf. cahier des charges) */
export type SessionStatus = "created" | "connecting" | "qr_required" | "connected" | "reconnecting" | "disconnected" | "failed"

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
  status: MessageStatus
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

/** Cycle de vie d'un message */
export type MessageStatus = "scheduled" | "queued" | "processing" | "sent" | "delivered" | "read" | "failed" | "cancelled" | "received"

export interface PageMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface SessionQr {
  sessionId: string
  status: SessionStatus
  qrCode: string | null
  qrRaw: string | null
  pairingCode: string | null
  expiresInSeconds: number | null
}

export interface SessionEvent {
  id: string
  status: SessionStatus
  reason: string | null
  createdAt: string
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

export interface WebhookTestResult {
  success: boolean
  status: number | null
  error: string | null
  durationMs: number
}

export interface WebhookDelivery {
  id: string
  eventId: string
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

export interface CreatedApiKey extends ApiKey {
  /** Cle secrete en clair : affichee une seule fois */
  secret: string
  warning: string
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

export interface Kpis {
  sent: number
  received: number
  delivered: number
  read: number
  failed: number
  pending: number
  successRate: number | null
  avgProcessingMs: number | null
  activeSessions: number
  failedWebhookDeliveries24h: number
}

export interface Stats {
  kpis: Kpis
  totals: { messages: number; contacts: number; sessions: number; failedWebhookDeliveries24h: number }
  periodDays: number
  messagesByStatus: Record<string, number>
  sessionsByStatus: Record<string, number>
  daily: Array<{ date: string; outgoing: number; incoming: number }>
  tenants?: number
  runningSessions?: number
  queues?: Record<"send" | "webhooks", Record<string, number>>
}

export interface Usage {
  period: { from: string; to: string }
  totals: { messagesSent: number; messagesReceived: number; messagesFailed: number; mediaFiles: number; mediaBytes: number }
  limits: {
    sessions: { used: number; max: number }
    requestsPerMinute: number
    sendRatePerSecond: number
    mediaMaxBytes: number
  }
  daily: Array<{ date: string; messagesSent: number; messagesReceived: number; messagesFailed: number }>
}

export interface AuditLog {
  id: string
  tenantId: string | null
  tenantName: string | null
  actorType: "admin" | "api_key" | "system"
  actorId: string | null
  action: string
  targetType: string | null
  targetId: string | null
  metadata: Record<string, unknown> | null
  ip: string | null
  requestId: string | null
  createdAt: string
}

export interface Me {
  isAdmin: boolean
  apiKeyId: string | null
  requestId?: string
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

export type EventType =
  | "message.received"
  | "message.status"
  | "message.failed"
  | "message.reaction"
  | "session.connected"
  | "session.disconnected"
  | "session.qr_updated"
  | "session.status"

/** Evenement du bus (identique au corps des webhooks) */
export interface LiveEvent {
  id: string
  type: EventType
  createdAt: string
  tenantId: string
  data: Record<string, any>
}
