# WhatsApp Service — Pont API pour WhatsApp

Une solution multi-tenant qui permet de connecter des comptes WhatsApp et de recevoir/envoyer des messages par API.

## À quoi ça sert ?

Vous avez une application qui doit envoyer ou recevoir des messages WhatsApp de façon automatisée. Au lieu de connecter votre application directement à WhatsApp (ce qui est complexe et instable), vous passez par ce service qui :

- Gère la connexion WhatsApp Web (scan de QR code)
- Maintient la session active 24h/24
- Reçoit les messages entrants et les redirige vers votre serveur
- Envoie les messages que votre application lui demande
- Gère les files d'attente pour ne rien perdre

## Comment ça marche ?

```
Votre app → API REST → Service → WhatsApp
                 ↓
            Webhook → Votre serveur (messages reçus)
```

### Envoi de message

1. Votre application fait `POST /api/v1/messages` avec le numéro et le texte
2. Le service met le message dans une file d'attente (Redis)
3. Une tâche de fond prend le message et l'envoie via WhatsApp Web
4. Le statut est mis à jour (envoyé, délivré, échoué)

### Réception de message

1. WhatsApp reçoit un message → le service le détecte immédiatement
2. Il regarde si vous avez configuré un **webhook** (une URL sur votre serveur)
3. Il POSTe le message sur votre URL avec une signature HMAC pour prouver que c'est bien lui
4. Si votre serveur ne répond pas, il réessaie 3 fois

## Concepts

| Notion | Explication |
|---|---|
| **Tenant** | Un client / projet. Chaque tenant a ses propres comptes WhatsApp. |
| **Clé API** | Une clé secrète (`sk_...`) qui authentifie les requêtes de votre app. |
| **Session** | Un compte WhatsApp connecté (via QR code). Chaque session a son propre numéro. |
| **Webhook** | Une URL sur votre serveur où le service POSTe les messages reçus. |
| **Message Log** | L'historique de tous les messages envoyés (avec statut). |

## Démarrage rapide

```bash
# 1. Lancer l'infrastructure (PostgreSQL + MongoDB + Redis)
npm run docker:up

# 2. Créer les tables
npm run db:migrate

# 3. Démarrer le serveur
npm run dev
```

Le serveur écoute sur http://localhost:3000.

### Premiers pas

1. Allez sur http://localhost:3000
2. Entrez la clé admin (configurée dans `.env` : `admin-secret-key-change-me`)
3. Créez un tenant ("Mon Projet")
4. Générez une clé API pour ce tenant
5. Utilisez cette clé dans vos requêtes (en-tête `X-API-Key`)
6. Créez une session WhatsApp en scannant le QR code
7. Envoyez votre premier message !

## Fichier de configuration

Copiez `.env.example` en `.env` :

```
ADMIN_KEY="votre-cle-secrete"
```

## Interface web

Le tableau de bord SvelteKit (accessible à http://localhost:3000) permet de :

- Voir les stats en temps réel (sessions actives, messages envoyés)
- Démarrer/arrêter des sessions WhatsApp avec QR code
- Envoyer des messages simples, programmés, ou avec boutons interactifs
- Diffusion (broadcast) vers plusieurs destinataires
- Gérer les tenants et clés API
- Gérer un carnet de contacts
- Configurer les webhooks
- Consulter l'historique des messages
- Documentation API intégrée à `/docs`

## API Endpoints

| Méthode | Route | Description |
|---------|-------|-------------|
| `POST` | `/api/v1/sessions/start` | Démarrer une session WhatsApp |
| `GET` | `/api/v1/sessions` | Lister les sessions |
| `GET` | `/api/v1/sessions/qr` | QR code d'une session |
| `POST` | `/api/v1/sessions/stop` | Arrêter une session |
| `POST` | `/api/v1/messages` | Envoyer un message (texte, image, boutons) |
| `GET` | `/api/v1/messages` | Historique des messages |
| `GET` | `/api/v1/messages/scheduled` | Messages programmés |
| `DELETE` | `/api/v1/messages/scheduled/:id` | Annuler une programmation |
| `POST` | `/api/v1/messages/broadcast` | Diffusion groupée |
| `POST` | `/api/v1/contacts` | Créer un contact |
| `GET` | `/api/v1/contacts` | Lister les contacts |
| `GET` | `/api/v1/contacts/search` | Rechercher un contact |
| `DELETE` | `/api/v1/contacts/:id` | Supprimer un contact |
| `POST` | `/api/v1/webhooks` | Créer un webhook |
| `POST` | `/api/v1/webhooks/:id/test` | Tester un webhook |
| `GET` | `/api/v1/stats` | Statistiques du tenant |
| `GET` | `/api/admin/stats` | Statistiques globales (admin) |
| `GET` | `/api/admin/tenants` | Gestion des tenants (admin) |
| `GET` | `/api/admin/api-keys` | Gestion des clés API (admin) |

### Boutons interactifs

Ajoutez jusqu'à 3 boutons à vos messages :

```json
POST /api/v1/messages
{
  "to": "22890123456",
  "text": "Confirmez votre rendez-vous :",
  "buttons": [
    { "id": "yes", "text": "Oui" },
    { "id": "no", "text": "Non" },
    { "id": "later", "text": "Plus tard" }
  ]
}
```

Les clics sur boutons sont reçus via webhook comme des messages entrants avec `selectedButtonId`.

## Variables d'environnement

| Variable | Description | Défaut |
|----------|-------------|--------|
| `PORT` | Port du serveur | `3000` |
| `HOST` | Hôte | `0.0.0.0` |
| `ADMIN_KEY` | Clé admin pour l'interface | `admin-secret-key` |
| `DATABASE_URL` | PostgreSQL (Prisma) | `postgresql://...` |
| `MONGODB_URI` | MongoDB (sessions Baileys) | `mongodb://localhost:27017` |
| `REDIS_URL` | Redis (BullMQ) | `redis://localhost:6379` |
| `CORS_ORIGIN` | Origine CORS | `*` |
| `RATE_LIMIT_MAX` | Requêtes/min max par clé | `60` |

## Licence

ISC
