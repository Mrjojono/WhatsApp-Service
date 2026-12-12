import { toMediaDto } from "../media/media.mapper.js"
import type { MessageRow } from "./messages.repository.js"

type MessageLike = Omit<MessageRow, "media"> & { media?: MessageRow["media"] }

/** Message expose par l'API, le flux temps reel et les webhooks. */
export function toMessageDto(m: MessageLike) {
  const payload = (m.payload ?? null) as Record<string, unknown> | null
  const { pinnedSession: _internal, ...publicPayload } = payload ?? {}
  return {
    id: m.id,
    sessionId: m.sessionId,
    direction: m.direction,
    chatId: m.chatId,
    from: m.direction === "incoming" ? (m.participant ?? m.chatId) : null,
    to: m.direction === "outgoing" ? m.chatId : null,
    participant: m.participant,
    pushName: m.pushName,
    type: m.type,
    body: m.body,
    payload: payload ? publicPayload : null,
    media: m.media ? toMediaDto(m.media) : null,
    status: m.status,
    error: m.error,
    attempts: m.attempts,
    externalId: m.externalId,
    broadcastId: m.broadcastId,
    idempotencyKey: m.idempotencyKey,
    scheduledAt: m.scheduledAt,
    sentAt: m.sentAt,
    deliveredAt: m.deliveredAt,
    readAt: m.readAt,
    createdAt: m.createdAt,
  }
}

export type MessageDto = ReturnType<typeof toMessageDto>
