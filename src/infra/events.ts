/**
 * Bus d'evenements interne (in-process).
 * Les modules publient ici (session connectee, message recu, statut...) ;
 * les webhooks et le flux temps reel (SSE) s'y abonnent.
 *
 * Un evenement a le meme format partout (webhook, SSE) :
 *   { id: "evt_...", type, createdAt, tenantId, data }
 */
import { EventEmitter } from "node:events"
import { randomToken } from "../common/crypto.js"

export const EVENT_TYPES = [
  "message.received", // nouveau message entrant
  "message.status", // changement de statut : sent | delivered | read
  "message.failed", // echec definitif d'envoi
  "message.reaction", // reaction recue
  "session.connected",
  "session.disconnected", // perte de connexion (reconnexion en cours ou non : voir data.status)
  "session.qr_updated", // nouveau QR code / code d'appairage
  "session.status", // tout changement d'etat (vue generale)
] as const

export type EventType = (typeof EVENT_TYPES)[number]

export interface DomainEvent<T = Record<string, unknown>> {
  id: string
  type: EventType
  createdAt: string
  tenantId: string
  data: T
}

class EventBus {
  private emitter = new EventEmitter()

  constructor() {
    this.emitter.setMaxListeners(1000)
  }

  publish(type: EventType, tenantId: string, data: Record<string, unknown>): DomainEvent {
    const evt: DomainEvent = { id: `evt_${randomToken(12)}`, type, createdAt: new Date().toISOString(), tenantId, data }
    this.emitter.emit("event", evt)
    return evt
  }

  /** Retourne une fonction de desabonnement. */
  subscribe(listener: (evt: DomainEvent) => void): () => void {
    this.emitter.on("event", listener)
    return () => this.emitter.off("event", listener)
  }
}

export const bus = new EventBus()
