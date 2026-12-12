const TONES = ["green", "blue", "yellow", "red", "gray"] as const
export type AvatarTone = (typeof TONES)[number]

/** Couleur stable pour un nom donne (somme des codes de caracteres). */
export function avatarTone(name: string | null): AvatarTone {
  const sum = [...(name ?? "?")].reduce((n, ch) => n + ch.charCodeAt(0), 0)
  return TONES[sum % TONES.length]
}
