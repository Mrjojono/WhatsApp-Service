/**
 * Geometrie du graphique en barres empilees (calculs purs, sans DOM).
 * Barres a coins superieurs arrondis (4px) posees sur la ligne de base,
 * separation de 2px entre segments.
 */
export interface DailyPoint {
  date: string
  outgoing: number
  incoming: number
}

export const CHART_HEIGHT = 160
export const SEGMENT_GAP = 2

/** Plafond "rond" de l'axe (1, 2, 3... x puissance de 10). */
export function niceMax(max: number): number {
  const m = Math.max(1, max)
  const step = 10 ** Math.floor(Math.log10(m))
  return Math.ceil(m / step) * step
}

/** Chemin SVG d'une barre (coins superieurs arrondis si `round`). */
export function barPath(x: number, base: number, width: number, height: number, radius: number, round: boolean): string {
  if (height <= 0) return ""
  const r = round ? Math.min(radius, height) : 0
  const top = base - height
  return `M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + width - r} Q${x + width},${top} ${x + width},${top + r} V${base} Z`
}

export function dayLabel(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
}

/** Dimensions et barres calculees pour une largeur donnee. */
export function layout(data: DailyPoint[], width: number) {
  const slot = width / Math.max(1, data.length)
  const barW = Math.max(4, Math.min(28, slot * 0.6))
  const radius = Math.min(4, barW / 2)
  const top = niceMax(Math.max(0, ...data.map((d) => d.outgoing + d.incoming)))
  const y = (v: number) => (v / top) * CHART_HEIGHT
  const labelEvery = Math.ceil(data.length / 7)

  const bars = data.map((d, i) => {
    const hOut = y(d.outgoing)
    const hIn = y(d.incoming)
    const x = i * slot + (slot - barW) / 2
    const inBase = CHART_HEIGHT - hOut - (hOut > 0 ? SEGMENT_GAP : 0)
    return {
      point: d,
      slotX: i * slot,
      center: i * slot + slot / 2,
      out: barPath(x, CHART_HEIGHT, barW, hOut, radius, hIn <= 0),
      in: barPath(x, inBase, barW, hIn, radius, true),
      showLabel: i % labelEvery === 0 || i === data.length - 1,
    }
  })

  return { slot, top, grid: [0.5, 1].map((f) => CHART_HEIGHT - y(top * f)), bars }
}
