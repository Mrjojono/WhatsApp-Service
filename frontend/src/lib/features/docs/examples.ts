/** Contenu de la documentation : sommaire et exemples de requetes (contrat /api/v1). */

export const DOC_SECTIONS = [
  { id: "demarrage", title: "Démarrage" },
  { id: "format", title: "Format des réponses" },
  { id: "auth", title: "Authentification" },
  { id: "sessions", title: "Sessions" },
  { id: "envoi", title: "Envoyer un message" },
  { id: "medias", title: "Médias" },
  { id: "diffusion", title: "Diffusion" },
  { id: "reception", title: "Recevoir (webhooks)" },
  { id: "temps-reel", title: "Temps réel (SSE)" },
  { id: "suivi", title: "Consommation & audit" },
  { id: "cli", title: "CLI" },
  { id: "erreurs", title: "Erreurs & limites" },
] as const

export const SESSION_STATES = ["created", "connecting", "qr_required", "connected", "reconnecting", "disconnected", "failed"]
export const MESSAGE_LIFECYCLE = ["queued", "processing", "sent", "delivered", "read"]
export const WEBHOOK_EVENT_IDS = [
  "message.received",
  "message.status",
  "message.failed",
  "message.reaction",
  "session.connected",
  "session.disconnected",
  "session.qr_updated",
  "session.status",
]

export const ERROR_CODES: Array<[string, string, string]> = [
  ["400", "VALIDATION_ERROR", "Requête invalide (détails par champ dans error.details)"],
  ["401", "UNAUTHORIZED · API_KEY_EXPIRED", "Clé absente, invalide ou expirée"],
  ["403", "TENANT_SUSPENDED · ADMIN_ONLY", "Tenant suspendu ou route réservée à l'administrateur"],
  ["404", "NOT_FOUND", "Ressource introuvable (ou appartenant à un autre tenant)"],
  ["409", "SESSION_NOT_CONNECTED · CONFLICT", "Aucune session connectée, ou état incompatible (message déjà envoyé…)"],
  ["429", "RATE_LIMITED · LIMIT_REACHED", "Trop de requêtes (en-têtes x-ratelimit-*) ou limite du tenant atteinte"],
  ["500", "INTERNAL_ERROR", "Erreur interne : communiquez le requestId"],
]

export function buildExamples(origin: string) {
  const key = `-H "X-API-Key: sk_live_..."`
  const json = `-H "Content-Type: application/json"`
  return {
    envelope: `// Succes
{ "success": true, "data": { ... }, "meta": { "page": 1, "total": 42, "totalPages": 3 } }

// Erreur
{ "success": false, "error": { "code": "SESSION_NOT_CONNECTED", "message": "...", "requestId": "req_..." } }`,
    auth: `curl ${origin}/api/v1/me ${key}`,
    session: `# 1. Creer la session (la liaison demarre aussitot ; "connect": false pour differer)
curl -X POST ${origin}/api/v1/sessions ${key} ${json} -d '{"name":"Support"}'

# 2. Recuperer le QR code (data URL PNG dans data.qrCode, renouvele toutes les ~20 s)
curl ${origin}/api/v1/sessions/<id>/qr ${key}

# Variante sans QR : code d'appairage
curl -X POST ${origin}/api/v1/sessions ${key} ${json} -d '{"name":"Support","pairingPhone":"22890123456"}'`,
    send: `curl -X POST ${origin}/api/v1/messages ${key} ${json} \\
  -H "Idempotency-Key: commande-1234" -d '{
    "to": "22890123456",
    "text": "Bonjour ! Votre commande est prete."
  }'
# -> 202 { "success": true, "data": { "id": "...", "status": "queued" }, "meta": { "duplicate": false } }`,
    buttons: `{
  "to": "22890123456",
  "text": "Confirmez-vous le rendez-vous ?",
  "footer": "Cabinet Dupont",
  "buttons": [
    { "id": "oui", "text": "Oui" },
    { "id": "non", "text": "Non" },
    { "type": "cta_url", "text": "Voir le detail", "url": "https://exemple.com/rdv/42" }
  ]
}`,
    schedule: `{ "to": "22890123456", "text": "Rappel : RDV demain 9h", "scheduledAt": "2026-12-24T08:00:00Z" }`,
    media: `# Upload puis envoi
curl -X POST ${origin}/api/v1/media ${key} -F "file=@facture.pdf"
# -> { "success": true, "data": { "id": "med_..." } }

curl -X POST ${origin}/api/v1/messages ${key} ${json} -d '{
    "to": "22890123456", "type": "document", "text": "Votre facture",
    "media": { "mediaId": "med_..." }
  }'

# Ou directement depuis une URL publique
{ "to": "22890123456", "type": "image", "media": { "url": "https://exemple.com/promo.jpg" } }`,
    broadcast: `curl -X POST ${origin}/api/v1/messages/broadcast ${key} ${json} -d '{
    "tags": ["clients-vip"],
    "to": ["22890000001"],
    "text": "Bonjour {{name}}, -20% ce week-end !"
  }'
# -> { "success": true, "data": { "broadcastId": "...", "total": 42, "invalid": [] } }
# Suivi : GET /api/v1/broadcasts/<broadcastId>`,
    webhook: `POST https://votre-serveur/webhook
X-Webhook-Id: evt_...            (identique a chaque tentative : dedoublonnage)
X-Webhook-Event: message.received
X-Webhook-Timestamp: 1796990400
X-Webhook-Signature: v1=<HMAC-SHA256(secret, "timestamp.corps brut")>

{
  "id": "evt_...",
  "type": "message.received",
  "createdAt": "2026-12-11T12:00:00.000Z",
  "tenantId": "...",
  "data": {
    "sessionId": "...", "messageId": "...", "from": "22890123456",
    "type": "text", "text": "Bonjour", "pushName": "Ama", "media": null
  }
}`,
    verify: `import crypto from "node:crypto"

app.post("/webhook", express.raw({ type: "application/json" }), (req, res) => {
  const ts = req.get("X-Webhook-Timestamp") ?? ""
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return res.sendStatus(400) // anti-rejeu

  const expected = "v1=" + crypto.createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(\`\${ts}.\${req.body}\`).digest("hex")
  const received = req.get("X-Webhook-Signature") ?? ""
  if (expected.length !== received.length ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))) {
    return res.sendStatus(401)
  }
  const event = JSON.parse(req.body)
  // ... traitement idempotent : ignorer un event.id deja traite
  res.sendStatus(200)
})`,
    sse: `curl -N "${origin}/api/v1/events?events=message.received,session.status" ${key}`,
    usage: `curl "${origin}/api/v1/usage?from=2026-12-01T00:00:00Z" ${key}
curl "${origin}/api/v1/audit-logs?action=api_key" ${key}`,
    cli: `npm run build && npm link     # installe la commande wsvc
wsvc login --url ${origin}       # demande la cle et la memorise
wsvc sessions new Support        # QR code affiche dans le terminal
wsvc send 22890123456 "Bonjour"  # --image photo.jpg, --at "2026-12-24 09:00"...
wsvc chats ls                    # conversations
wsvc usage                       # consommation du mois
wsvc audit                       # journal d'audit
wsvc tail                        # evenements en direct
wsvc --help                      # toutes les commandes`,
  }
}
