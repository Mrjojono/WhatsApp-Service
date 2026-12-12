import type { ConversationRow } from "./conversations.repository.js"

export const toConversationDto = (c: ConversationRow, contactName: string | null) => ({
  chatId: c.chatId,
  name: contactName ?? c.pushName ?? null,
  contactName,
  pushName: c.pushName,
  isGroup: c.chatId.endsWith("@g.us"),
  unanswered: c.unanswered,
  lastMessage: {
    id: c.lastMessageId,
    body: c.lastBody,
    type: c.lastType,
    direction: c.lastDirection,
    status: c.lastStatus,
    createdAt: c.lastMessageAt,
  },
})
