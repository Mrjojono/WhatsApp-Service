/** Contenu de la page d'accueil. */
import { Building2, CalendarClock, Code2, Image, Inbox, Radio, ShieldCheck, Terminal, Webhook } from "lucide-svelte"

export const FEATURES = [
  { icon: Inbox, title: "Boîte de réception", text: "Répondez à vos clients depuis le dashboard, en temps réel, avec médias et accusés de lecture." },
  { icon: Webhook, title: "Webhooks signés", text: "Événements signés (HMAC + horodatage), relances automatiques, historique et rejeu." },
  { icon: Radio, title: "Diffusions", text: "Un message personnalisé à des centaines de contacts ciblés par tags, avec débit maîtrisé." },
  { icon: CalendarClock, title: "Programmation", text: "Planifiez vos rappels et relances ; annulez ou relancez à tout moment." },
  { icon: Image, title: "Médias & boutons", text: "Images, documents, notes vocales, localisation et boutons interactifs." },
  { icon: Building2, title: "Multi-clients", text: "Tenants isolés, clés API révocables, limites, consommation et journal d'audit." },
]

export const HIGHLIGHTS = [
  { icon: Code2, title: "API REST versionnée", text: "Référence OpenAPI interactive sur /api-docs." },
  { icon: Terminal, title: "CLI wsvc", text: "QR code dans le terminal, envoi, suivi en direct." },
  { icon: ShieldCheck, title: "Vos données chez vous", text: "PostgreSQL + Redis, identifiants chiffrés, rien ne transite par un tiers." },
]
