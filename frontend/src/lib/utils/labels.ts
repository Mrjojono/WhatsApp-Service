/** Libelles francais des statuts, types et evenements. */

export type Tone = "green" | "yellow" | "red" | "blue" | "gray" | "purple"

export const STATUS: Record<string, { label: string; tone: Tone }> = {
  // sessions
  created: { label: "Créée", tone: "gray" },
  connecting: { label: "Connexion…", tone: "yellow" },
  qr_required: { label: "QR à scanner", tone: "yellow" },
  connected: { label: "Connectée", tone: "green" },
  reconnecting: { label: "Reconnexion…", tone: "yellow" },
  disconnected: { label: "Déconnectée", tone: "gray" },
  // messages
  scheduled: { label: "Programmé", tone: "purple" },
  queued: { label: "En file", tone: "yellow" },
  processing: { label: "Envoi…", tone: "yellow" },
  sent: { label: "Envoyé", tone: "green" },
  delivered: { label: "Distribué", tone: "green" },
  read: { label: "Lu", tone: "blue" },
  failed: { label: "Échec", tone: "red" }, // message en echec ou session a relier
  cancelled: { label: "Annulé", tone: "gray" },
  received: { label: "Reçu", tone: "blue" },
  // divers
  active: { label: "Actif", tone: "green" },
  suspended: { label: "Suspendu", tone: "red" },
  success: { label: "Livré", tone: "green" },
  pending: { label: "En attente", tone: "yellow" },
}

export const DISCONNECT_REASONS: Record<string, string> = {
  stopped: "arrêtée manuellement",
  logout: "appareil délié",
  logged_out: "déliée depuis le téléphone",
  connectionLost: "connexion perdue",
  connectionReplaced: "ouverte ailleurs",
  restartRequired: "redémarrage demandé par WhatsApp",
  timedOut: "délai dépassé",
  qr_timeout: "QR code expiré sans scan",
  shutdown: "redémarrage du service",
}

export const MESSAGE_TYPES: Record<string, string> = {
  text: "Texte",
  image: "Image",
  video: "Vidéo",
  audio: "Audio",
  document: "Document",
  location: "Localisation",
  interactive: "Boutons",
  interactive_reply: "Réponse bouton",
  sticker: "Sticker",
  reaction: "Réaction",
  contact: "Contact",
  unknown: "Autre",
}

/** Evenements disponibles pour les webhooks (meme nommage que le flux temps reel). */
export const WEBHOOK_EVENTS: Array<{ id: string; label: string }> = [
  { id: "message.received", label: "Message reçu" },
  { id: "message.status", label: "Changement de statut (envoyé, distribué, lu)" },
  { id: "message.failed", label: "Échec d'envoi" },
  { id: "message.reaction", label: "Réaction reçue" },
  { id: "session.connected", label: "Session connectée" },
  { id: "session.disconnected", label: "Session déconnectée" },
  { id: "session.qr_updated", label: "QR code actualisé" },
  { id: "session.status", label: "Tout changement d'état de session" },
]

/** Statuts "en cours" : badge anime */
export const PENDING_STATUSES = new Set(["connecting", "reconnecting", "processing"])

export const AUDIT_ACTIONS: Record<string, string> = {
  "tenant.create": "Tenant créé",
  "tenant.update": "Tenant modifié",
  "tenant.suspend": "Tenant suspendu",
  "tenant.activate": "Tenant réactivé",
  "tenant.delete": "Tenant supprimé",
  "api_key.create": "Clé API créée",
  "api_key.update": "Clé API modifiée",
  "api_key.revoke": "Clé API révoquée",
  "api_key.delete": "Clé API supprimée",
  "session.create": "Session créée",
  "session.connect": "Session connectée",
  "session.disconnect": "Session déconnectée",
  "session.logout": "Appareil délié",
  "session.delete": "Session supprimée",
  "webhook.create": "Webhook créé",
  "webhook.update": "Webhook modifié",
  "webhook.delete": "Webhook supprimé",
  "webhook.rotate_secret": "Secret de webhook régénéré",
  "contact.import": "Import de contacts",
}

export const ACTOR_TYPES: Record<string, string> = {
  admin: "Administrateur",
  api_key: "Clé API",
  system: "Système",
}

