/**
 * Bus d'evenements interne (in-process).
 * Les modules publient ici (session connectee, message recu, statut...) ;
 * les webhooks et le flux temps reel (SSE) s'y abonnent.
 */
import { EventEmitter } from "node:events"

export const WEBHOOK_EVENTS = [
  "message.received",
  "message.sent",
  "message.delivered",
  "message.read",
  "message.failed",
  "session.status",
] as const

export type DomainEventName = (typeof WEBHOOK_EVENTS)[number]

export interface DomainEvent<T = Record<string, unknown>> {
  event: DomainEventName
  tenantId: string
  data: T
  timestamp: string
}

class EventBus {
  private emitter = new EventEmitter()

  constructor() {
    this.emitter.setMaxListeners(1000)
  }

  publish(event: DomainEventName, tenantId: string, data: Record<string, unknown>) {
    const evt: DomainEvent = { event, tenantId, data, timestamp: new Date().toISOString() }
    this.emitter.emit("event", evt)
  }

  /** Retourne une fonction de desabonnement. */
  subscribe(listener: (evt: DomainEvent) => void): () => void {
    this.emitter.on("event", listener)
    return () => this.emitter.off("event", listener)
  }
}

export const bus = new EventBus()
