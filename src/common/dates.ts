/** Helpers de dates (toutes les bornes de jour sont en UTC). */

export const MINUTE_MS = 60_000
export const HOUR_MS = 60 * MINUTE_MS
export const DAY_MS = 24 * HOUR_MS

/** Date situee `ms` millisecondes dans le passe. */
export const ago = (ms: number, now = Date.now()) => new Date(now - ms)

/** Minuit UTC du jour de `date`. */
export function startOfUtcDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

/** 1er du mois UTC de `date`. */
export const startOfUtcMonth = (date = new Date()) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))

export const addUtcDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY_MS)

/** "2026-12-11" */
export const dayKey = (date: Date) => date.toISOString().slice(0, 10)

/** Les `count` jours consecutifs a partir de `from` (inclus), au format dayKey. */
export const utcDays = (from: Date, count: number) => Array.from({ length: count }, (_, i) => dayKey(addUtcDays(from, i)))

/** La date si elle est dans le futur (marge 1 s), sinon null. */
export const futureOrNull = (date?: Date | null) => (date && date.getTime() > Date.now() + 1000 ? date : null)
