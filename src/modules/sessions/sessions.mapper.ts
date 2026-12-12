import type { SessionRow } from "./sessions.repository.js"

const QR_TTL_SECONDS = 20

type SessionLike = Omit<SessionRow, "tenant"> & { tenant?: { name: string } }

/** Session exposee par l'API (les credentials ne sont jamais exposes). */
export function toSessionDto(s: SessionLike, opts: { running: boolean; withQr?: boolean }) {
  return {
    id: s.id,
    sessionId: s.id, // compatibilite v1
    tenantId: s.tenantId,
    tenantName: s.tenant?.name,
    name: s.name,
    status: s.status,
    desiredState: s.desiredState,
    running: opts.running,
    phoneNumber: s.phoneNumber,
    pushName: s.pushName,
    // Appareil lie : credentials presents et numero connu
    linked: s.creds !== null && !!s.phoneNumber,
    lastDisconnectReason: s.lastDisconnectReason,
    connectedAt: s.connectedAt,
    pairingCode: s.pairingCode,
    ...(opts.withQr ? { qrCode: s.qrCode, qrRaw: s.qrRaw } : { hasQr: !!s.qrCode }),
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  }
}

/** QR code / code d'appairage en attente. */
export const toQrDto = (s: SessionLike) => ({
  sessionId: s.id,
  status: s.status,
  qrCode: s.qrCode,
  qrRaw: s.qrRaw,
  pairingCode: s.pairingCode,
  expiresInSeconds: s.qrCode ? Math.max(0, QR_TTL_SECONDS - Math.round((Date.now() - s.updatedAt.getTime()) / 1000)) : null,
})
