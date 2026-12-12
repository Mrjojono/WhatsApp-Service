# WhatsApp Service

API WhatsApp **auto-hébergée** et multi-clients. Vous liez un numéro en scannant un QR code (comme WhatsApp Web), puis vous envoyez et recevez des messages depuis une API REST, un dashboard web ou la ligne de commande `wsvc`.

- **Envoi** : texte, images, vidéos, audio et notes vocales, documents, localisation, boutons interactifs. Envois programmés et diffusions personnalisées (`{{name}}`).
- **Réception** : messages entrants, y compris les médias et les clics sur les boutons. Statuts de livraison et de lecture.
- **Webhooks signés** (HMAC-SHA256), avec relances automatiques, historique des livraisons et renvoi.
- **Temps réel** : flux SSE, utilisé aussi par le dashboard.
- **Multi-tenant** : chaque client a ses données isolées, des clés API révocables (avec expiration) et ses propres limites. Un administrateur gère l'ensemble.
- **Dashboard** : boîte de réception, sessions avec QR code en direct, messages, contacts, webhooks, clés API et tenants. Thème clair et sombre.
- **CLI `wsvc`** : affiche le QR code dans le terminal, envoie des messages et suit les événements en direct.

> Le service utilise [Baileys](https://github.com/WhiskeySockets/Baileys), une bibliothèque non officielle. Il n'est pas affilié à WhatsApp ni à Meta. Respectez les conditions d'utilisation de WhatsApp et évitez le spam, qui mène au bannissement du numéro.

## Démarrage rapide

Prérequis : Node.js ≥ 22 et Docker (pour PostgreSQL et Redis).

```bash
cp .env.example .env              # puis choisissez un ADMIN_KEY long et aléatoire
npm install && npm --prefix frontend install
npm run docker:up                 # PostgreSQL + Redis (exposés sur localhost uniquement)
npm run db:deploy                 # applique les migrations
npm run build:all                 # compile le backend et le dashboard
npm start                         # http://localhost:3000
```

Ouvrez ensuite http://localhost:3000/dashboard et connectez-vous avec `ADMIN_KEY`. Créez un tenant avec une clé API, puis une session, et scannez le QR code.

En développement, lancez `npm run dev` pour le backend (rechargement auto) et `npm --prefix frontend run dev` pour le dashboard sur :5173, avec un proxy vers l'API.

### Docker (production)

```bash
# .env : ADMIN_KEY, APP_SECRET (openssl rand -hex 32), PUBLIC_URL, POSTGRES_PASSWORD
docker compose --profile app up -d --build
```

L'image applique les migrations au démarrage, sert l'API et le dashboard sur le port 3000, et stocke les médias dans le volume `/data`. Placez un reverse proxy HTTPS (Caddy, Nginx, Traefik) devant le service.

## Architecture

```
src/
├── main.ts                 démarrage, restauration des sessions, arrêt propre
├── app.ts                  Fastify : plugins, erreurs, OpenAPI, dashboard statique
├── config/env.ts           variables d'environnement validées (zod)
├── infra/                  prisma, redis, logger, erreurs, bus d'événements, crypto, réseau (anti-SSRF), téléphones
├── modules/
│   ├── auth/               authentification par clé (X-API-Key), admin, X-Tenant-Id
│   ├── api-keys/           clés API (sha256, préfixe visible, expiration, révocation)
│   ├── tenants/            gestion des clients (admin)
│   ├── whatsapp/           SessionManager (Baileys), état d'auth dans PostgreSQL, parsing entrant, contenu sortant
│   ├── sessions/           API des sessions (création, QR, appairage, connect/disconnect/logout, historique)
│   ├── messages/           envoi, file BullMQ, programmation, diffusion, conversations, statuts
│   ├── media/              upload, stockage, liens signés
│   ├── webhooks/           abonnements, livraisons signées et relances (BullMQ)
│   ├── contacts/           carnet, tags, import CSV
│   ├── stats/              statistiques, consommation (/usage), métriques Prometheus (/metrics)
│   ├── audit/              journal des actions sensibles
│   └── events/             flux SSE
└── cli/                    CLI wsvc
frontend/                   dashboard SvelteKit 2 / Svelte 5 (statique, servi par le backend)
├── src/styles/             tokens (couleurs clair/sombre), styles de base, classes partagées
├── src/lib/api/            client HTTP, flux SSE, types de l'API
├── src/lib/state/          état global (auth, thème, toasts, temps réel)
├── src/lib/components/     ui/ (composants réutilisables), layout/ (shell), charts/
├── src/lib/features/<x>/   un dossier par écran : x.svelte.ts (logique) + Composant.svelte + Composant.css
└── src/routes/             pages minces : assemblent les composants d'une feature
test/                       tests unitaires et d'intégration (vitest, vraie base de test)
```

- **PostgreSQL** stocke tout : tenants, clés, sessions avec leurs identifiants WhatsApp, messages, contacts, webhooks et médias (métadonnées).
- **Redis / BullMQ** gère les files d'envoi (débit limité, relances, envois programmés) et de livraison des webhooks.
- Chaque message a une ligne en base dès sa création. Son statut évolue : `scheduled` → `queued` → `processing` → `sent` → `delivered` → `read`, ou bien `failed` ou `cancelled`. Les messages entrants ont le statut `received`.
- Le service doit tourner en **une seule instance** : une connexion WhatsApp ne peut vivre que dans un seul processus.

## API

Toutes les routes `/api/v1/*` exigent l'en-tête `X-API-Key`. La référence complète, interactive, est sur **`/api-docs`** (OpenAPI). Un guide est disponible sur `/docs`.

| Domaine | Routes principales |
|---|---|
| Compte | `GET /api/v1/me` |
| Sessions | `GET/POST /api/v1/sessions`, `GET/PATCH/DELETE /api/v1/sessions/:id`, `GET /api/v1/sessions/:id/qr\|events`, `POST /api/v1/sessions/:id/connect\|disconnect\|logout` |
| Messages | `POST /api/v1/messages`, `POST /api/v1/messages/broadcast`, `GET /api/v1/messages`, `GET /api/v1/messages?status=scheduled`, `POST /api/v1/messages/:id/cancel\|retry`, `GET /api/v1/broadcasts/:id` |
| Conversations | `GET /api/v1/conversations`, `GET /api/v1/conversations/:chatId/messages` |
| Médias | `POST /api/v1/media` (multipart), `GET/DELETE /api/v1/media/:id` |
| Contacts | `GET/POST /api/v1/contacts`, `POST /api/v1/contacts/import`, `GET /api/v1/contacts/tags`, `PATCH/DELETE /api/v1/contacts/:id` |
| Webhooks | `GET/POST /api/v1/webhooks`, `PATCH/DELETE /api/v1/webhooks/:id`, `POST …/:id/test\|rotate-secret`, `GET …/:id/deliveries`, `POST /api/v1/webhooks/deliveries/:id/redeliver` |
| Clés API | `GET/POST /api/v1/api-keys`, `PATCH/DELETE /api/v1/api-keys/:id` |
| Temps réel | `GET /api/v1/events` (SSE) |
| Suivi | `GET /api/v1/usage`, `GET /api/v1/audit-logs`, `GET /metrics` (Prometheus, Bearer `METRICS_TOKEN` ou clé admin) |
| Admin | `/api/admin/tenants`, `/api/admin/api-keys`, `/api/admin/sessions`, `/api/admin/stats` |
| Santé | `GET /health`, `GET /ready` |

Exemple :

```bash
curl -X POST http://localhost:3000/api/v1/messages \
  -H "X-API-Key: sk_live_..." -H "Content-Type: application/json" \
  -H "Idempotency-Key: commande-42" -d '{"to":"22890123456","text":"Bonjour !"}'
```

### Webhooks

Événements disponibles : `message.received`, `message.status` (sent, delivered, read), `message.failed`, `message.reaction`, `session.connected`, `session.disconnected`, `session.qr_updated` et `session.status`.

Le corps est `{ "id": "evt_...", "type", "createdAt", "tenantId", "data" }`. Chaque requête porte ces en-têtes :

- `X-Webhook-Event`
- `X-Webhook-Id` : l'identifiant de l'événement, identique à chaque tentative (pour dédoublonner)
- `X-Webhook-Timestamp` : horodatage Unix en secondes
- `X-Webhook-Signature: v1=<HMAC-SHA256(secret, "timestamp.corps brut")>`. Refusez les horodatages de plus de 5 minutes.

Une réponse non-2xx, ou l'absence de réponse sous 10 s, déclenche une relance avec un délai croissant (6 tentatives par défaut).

## CLI

```bash
npm run build && npm link         # installe la commande wsvc
wsvc login --url http://localhost:3000
wsvc sessions new Support         # QR code dans le terminal
wsvc send 22890123456 "Bonjour" --image ./promo.jpg
wsvc broadcast "Bonjour {{name}}" --tag clients
wsvc chats ls && wsvc chats show 22890123456
wsvc tail                         # événements en direct
wsvc --help
```

Options globales : `--url`, `--key`, `--tenant` (admin) et `--json` (sortie pour scripts). La configuration est enregistrée dans `~/.config/wsvc/config.json`, en mode 0600.

## Configuration

Toutes les variables sont documentées dans [`.env.example`](.env.example). Les principales :

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | PostgreSQL (obligatoire) |
| `ADMIN_KEY` | clé administrateur, au moins 12 caractères (obligatoire) |
| `APP_SECRET` | signature des liens médias (obligatoire en production) |
| `REDIS_URL` | Redis (par défaut `redis://127.0.0.1:6379`) |
| `PUBLIC_URL` | URL publique, utilisée dans les liens médias envoyés aux webhooks |
| `SEND_RATE_PER_SECOND` | débit d'envoi global (5 par défaut) |
| `MAX_SESSIONS_PER_TENANT` / `MAX_SESSIONS_GLOBAL` | limites de sessions |
| `CORS_ORIGIN` | origines autorisées si le dashboard est hébergé ailleurs |

## Dashboard sur GitHub Pages

Le dashboard est servi par le backend (même origine, rien à configurer). Il peut aussi être publié sur GitHub Pages par le workflow `.github/workflows/deploy-frontend.yml`, à chaque push sur `main` qui touche `frontend/` (ou manuellement depuis l'onglet *Actions*) :

1. Dans *Settings > Secrets and variables > Actions > Variables*, créer `API_URL` avec l'URL publique du backend (ex. `https://api.mondomaine.com`). Facultatif : sans cette variable, l'écran de connexion demande l'adresse du serveur (mémorisée dans le navigateur).
2. Côté backend, autoriser l'origine de la page : `CORS_ORIGIN=https://<utilisateur>.github.io`.
3. Dans *Settings > Pages*, choisir la branche `gh-pages` comme source.

Le build utilise `BASE_PATH=/<nom-du-dépôt>` et `VITE_API_URL=$API_URL`. Pour tester en local : `BASE_PATH=/WhatsApp-Service VITE_API_URL=http://localhost:3000 npm run build`.

## Tests

```bash
npm run docker:up
npm test           # unitaires + intégration (crée et migre la base whatsapp_test, Redis db 15)
npm run typecheck  # backend + dashboard
```

La CI GitHub (`.github/workflows/ci.yml`) lance le typecheck, les tests et les builds, puis construit l'image Docker.

## Migration depuis la v1

La migration `20261211162900_v2_refonte` convertit les données existantes :

- **Historique** : `MessageLog` est copié dans `Message` (statuts convertis). La table `Preference` est supprimée. Les webhooks dont le transfert était désactivé (`forward.enabled=false`) sont désactivés.
- **MongoDB n'est plus utilisé.** Les identifiants WhatsApp sont maintenant stockés dans PostgreSQL, donc chaque **session doit être reliée une fois** : rescannez le QR code depuis le dashboard ou avec `wsvc sessions qr <id>`.
- **Clés API v1** (bcrypt) : les clés créées avec un préfixe restent valides. Les plus anciennes, sans préfixe, doivent être régénérées.
- **Contrat API v2** : les réponses sont enveloppées (`{ success, data, meta }` / `{ success: false, error }`), les routes de session deviennent `connect|disconnect|logout`, la signature des webhooks passe en `v1=` avec horodatage, et les clés commencent par `sk_live_`. Les intégrations existantes doivent être adaptées.
