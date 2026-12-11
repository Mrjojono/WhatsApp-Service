/** Fonctions pures du fil de discussion. */
import type { Message } from "$lib/api/types"
import { dayLabel } from "$lib/utils/format"

export interface DayGroup {
  day: string
  items: Message[]
}

/** Regroupe les messages (deja tries) par jour. */
export function groupByDay(messages: Message[]): DayGroup[] {
  const groups: DayGroup[] = []
  for (const m of messages) {
    const day = dayLabel(m.createdAt)
    if (groups.at(-1)?.day !== day) groups.push({ day, items: [] })
    groups.at(-1)!.items.push(m)
  }
  return groups
}

/** Insere ou remplace un message dans le fil ; retourne true s'il est nouveau. */
export function upsert(thread: Message[], m: Message): boolean {
  const i = thread.findIndex((x) => x.id === m.id)
  if (i >= 0) {
    thread[i] = m
    return false
  }
  thread.push(m)
  return true
}

export const isGroupChat = (chatId: string) => chatId.endsWith("@g.us")

export const mapsUrl = (p: { latitude: number; longitude: number }) => `https://maps.google.com/?q=${p.latitude},${p.longitude}`
