/** Helpers de collections. */

/** Valeurs uniques, ordre conserve. */
export const unique = <T>(items: Iterable<T>) => [...new Set(items)]

/** Nombre d'occurrences de chaque valeur. */
export function countBy<T>(items: Iterable<T>, key: (item: T) => string | string[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of items) {
    for (const k of [key(item)].flat()) counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  return counts
}

/** Resultat d'un `groupBy` Prisma avec `_count._all` -> { valeur: nombre }. */
export function countsByKey<K extends string, R extends Record<K, string> & { _count: { _all: number } }>(rows: R[], key: K) {
  return Object.fromEntries(rows.map((r) => [r[key], r._count._all])) as Record<string, number>
}

export const sum = (values: Iterable<number>) => {
  let total = 0
  for (const v of values) total += v
  return total
}
