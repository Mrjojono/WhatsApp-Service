/** Flux d'evenements temps reel (SSE) partage par toutes les pages. */
import { api } from "$lib/api"
import type { LiveEvent } from "$lib/api/types"

type Listener = (e: LiveEvent) => void

class LiveState {
  connected = $state(false)
  recent = $state<LiveEvent[]>([])
  private listeners = new Set<Listener>()
  private stop: (() => void) | null = null

  start() {
    this.stopStream()
    this.stop = api.subscribe(
      (e) => {
        this.recent.unshift(e)
        if (this.recent.length > 50) this.recent.length = 50
        for (const l of this.listeners) l(e)
      },
      (ok) => (this.connected = ok),
    )
  }

  stopStream() {
    this.stop?.()
    this.stop = null
    this.connected = false
    this.recent.length = 0
  }

  /** S'abonner ; retourne la fonction de desabonnement (a retourner depuis un $effect). */
  on(listener: Listener) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Raccourci : n'ecouter que les types qui commencent par `prefix` (ex. "message.", "session."). */
  onPrefix(prefix: string, listener: Listener) {
    return this.on((e) => e.type.startsWith(prefix) && listener(e))
  }
}

export const live = new LiveState()
