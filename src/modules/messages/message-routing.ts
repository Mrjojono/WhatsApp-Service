/** Choix de la session d'envoi et verification des medias references. */
import { orNotFound, sessionNotConnected } from "../../common/errors.js"
import { assertPublicUrl } from "../../infra/net.js"
import { mediaService } from "../media/media.service.js"
import { sessionsRepository } from "../sessions/sessions.repository.js"
import { sessionManager } from "../whatsapp/session-manager.js"
import type { OutgoingPayload } from "../whatsapp/outgoing.js"

/**
 * Session qui enverra le message :
 * - session demandee : doit appartenir au tenant (et etre connectee pour un envoi immediat) ;
 * - sinon une session connectee du tenant ; pour un envoi programme, une session censee tourner.
 */
export async function pickSession(tenantId: string, requested: string | undefined, scheduled: boolean): Promise<string> {
  if (requested) {
    const { id } = await orNotFound(sessionsRepository.findOwnedId(tenantId, requested), `Session "${requested}"`)
    if (!scheduled && !sessionManager.isConnected(id)) throw sessionNotConnected(`Session "${requested}" non connectee`)
    return id
  }
  const connected = sessionManager.connectedFor(tenantId)[0]
  if (connected) return connected
  const running = scheduled ? await sessionsRepository.findAnyRunning(tenantId) : null
  if (running) return running.id
  throw sessionNotConnected("Aucune session WhatsApp connectee. Connectez une session avant d'envoyer.")
}

/** Session effective au moment de l'envoi : bascule vers une session connectee si autorise. */
export function resolveSendingSession(tenantId: string, stored: string | null, pinned: boolean): string {
  if (!pinned && (!stored || !sessionManager.isConnected(stored))) stored = sessionManager.connectedFor(tenantId)[0] ?? stored
  if (!stored) throw sessionNotConnected("Aucune session disponible")
  return stored
}

/** Verifie en amont les medias references (existence, URL autorisee). */
export async function assertMediaUsable(tenantId: string, payload: OutgoingPayload) {
  if (payload.media?.mediaId) await mediaService.get(payload.media.mediaId, tenantId)
  if (payload.media?.url) await assertPublicUrl(payload.media.url)
}
