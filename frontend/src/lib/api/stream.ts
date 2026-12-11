/**
 * Flux temps reel (Server-Sent Events) via fetch, pour pouvoir envoyer l'en-tete X-API-Key.
 * Reconnexion automatique avec backoff ; retourne une fonction d'arret.
 */
import { API_URL, authHeaders } from "./client"
import type { LiveEvent } from "./types"

/** Decoupe un tampon SSE en blocs complets ; renvoie le reste non termine. */
function splitEvents(buffer: string): { blocks: string[]; rest: string } {
  const parts = buffer.split("\n\n")
  return { blocks: parts.slice(0, -1), rest: parts[parts.length - 1] }
}

function parseBlock(block: string): { event: string; data: string } {
  let event = "message"
  let data = ""
  for (const line of block.split("\n")) {
    if (line.startsWith("event: ")) event = line.slice(7)
    else if (line.startsWith("data: ")) data += line.slice(6)
  }
  return { event, data }
}

export function subscribe(onEvent: (e: LiveEvent) => void, onStatus?: (connected: boolean) => void): () => void {
  let stopped = false
  let controller: AbortController | null = null
  let retry = 1000

  const readStream = async (body: ReadableStream<Uint8Array>) => {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let buffer = ""
    for (;;) {
      const { value, done } = await reader.read()
      if (done) return
      const { blocks, rest } = splitEvents(buffer + decoder.decode(value, { stream: true }))
      buffer = rest
      for (const block of blocks) {
        const { event, data } = parseBlock(block)
        if (!data || event === "ready") continue
        try {
          onEvent(JSON.parse(data))
        } catch {
          /* evenement illisible : ignore */
        }
      }
    }
  }

  const run = async () => {
    while (!stopped) {
      controller = new AbortController()
      try {
        const res = await fetch(`${API_URL}/api/v1/events`, { headers: authHeaders(), signal: controller.signal })
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
        onStatus?.(true)
        retry = 1000
        await readStream(res.body)
      } catch {
        /* coupure : on reessaie */
      }
      onStatus?.(false)
      if (stopped) break
      await new Promise((r) => setTimeout(r, retry))
      retry = Math.min(retry * 2, 30_000)
    }
  }
  void run()
  return () => {
    stopped = true
    controller?.abort()
  }
}
