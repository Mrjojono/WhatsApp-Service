<script lang="ts">
    import { base } from "$app/paths";
    import { ArrowLeft, Code2, MessageCircle } from "lucide-svelte";
    import { auth } from "$lib/stores.svelte";
    import CopyButton from "$lib/components/CopyButton.svelte";

    const origin = typeof location !== "undefined" ? location.origin : "https://votre-serveur";

    const sections = [
        { id: "demarrage", title: "Démarrage" },
        { id: "auth", title: "Authentification" },
        { id: "sessions", title: "Sessions" },
        { id: "envoi", title: "Envoyer un message" },
        { id: "medias", title: "Médias" },
        { id: "diffusion", title: "Diffusion" },
        { id: "reception", title: "Recevoir (webhooks)" },
        { id: "temps-reel", title: "Temps réel (SSE)" },
        { id: "cli", title: "CLI" },
        { id: "erreurs", title: "Erreurs & limites" },
    ];

    const ex = {
        auth: `curl ${origin}/api/v1/me -H "X-API-Key: sk_..."`,
        session: `# 1. Creer la session (demarre la liaison)
curl -X POST ${origin}/api/v1/sessions -H "X-API-Key: sk_..." \\
  -H "Content-Type: application/json" -d '{"name":"Support"}'

# 2. Recuperer le QR code (data URL PNG dans "qrCode")
curl ${origin}/api/v1/sessions/<id> -H "X-API-Key: sk_..."

# Variante sans QR : code d'appairage
curl -X POST ${origin}/api/v1/sessions -H "X-API-Key: sk_..." \\
  -H "Content-Type: application/json" -d '{"name":"Support","pairingPhone":"22890123456"}'`,
        send: `curl -X POST ${origin}/api/v1/messages -H "X-API-Key: sk_..." \\
  -H "Content-Type: application/json" -d '{
    "to": "22890123456",
    "text": "Bonjour ! Votre commande est prete.",
    "idempotencyKey": "commande-1234"
  }'
# -> 202 { "message": { "id": "...", "status": "queued", ... } }`,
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
curl -X POST ${origin}/api/v1/media -H "X-API-Key: sk_..." -F "file=@facture.pdf"
# -> { "media": { "id": "med_..." } }

curl -X POST ${origin}/api/v1/messages -H "X-API-Key: sk_..." \\
  -H "Content-Type: application/json" -d '{
    "to": "22890123456", "type": "document", "text": "Votre facture",
    "media": { "mediaId": "med_..." }
  }'

# Ou directement depuis une URL publique
{ "to": "22890123456", "type": "image", "media": { "url": "https://exemple.com/promo.jpg" } }`,
        broadcast: `curl -X POST ${origin}/api/v1/messages/broadcast -H "X-API-Key: sk_..." \\
  -H "Content-Type: application/json" -d '{
    "tags": ["clients-vip"],
    "to": ["22890000001"],
    "text": "Bonjour {{name}}, -20% ce week-end !"
  }'
# -> { "broadcastId": "...", "total": 42, "invalid": [] }
# Suivi : GET /api/v1/broadcasts/<broadcastId>`,
        webhook: `POST https://votre-serveur/webhook
X-Webhook-Event: message.received
X-Webhook-Id: <id unique de livraison>
X-Webhook-Signature: sha256=<HMAC-SHA256(secret, corps brut)>

{
  "id": "<id de livraison>",
  "event": "message.received",
  "timestamp": "2026-12-11T10:00:00.000Z",
  "data": {
    "id": "...", "chatId": "22890123456", "pushName": "Ama",
    "type": "text", "body": "Bonjour", "media": null,
    "selectedButtonId": null, "status": "received"
  }
}`,
        verify: `import crypto from "node:crypto"

app.post("/webhook", express.raw({ type: "application/json" }), (req, res) => {
  const expected = "sha256=" + crypto.createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(req.body).digest("hex")
  const received = req.get("X-Webhook-Signature") ?? ""
  if (expected.length !== received.length ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))) {
    return res.sendStatus(401)
  }
  const event = JSON.parse(req.body)
  // ... traitement (idempotent : event.id peut etre rejoue)
  res.sendStatus(200)
})`,
        sse: `curl -N ${origin}/api/v1/events?events=message.received,session.status -H "X-API-Key: sk_..."`,
        cli: `npm run build && npm link     # installe la commande wsvc
wsvc login --url ${origin}       # demande la cle et la memorise
wsvc sessions new Support        # QR code affiche dans le terminal
wsvc send 22890123456 "Bonjour"  # --image photo.jpg, --at "2026-12-24 09:00"...
wsvc chats ls                    # conversations
wsvc tail                        # evenements en direct
wsvc --help                      # toutes les commandes`,
    };
</script>

<svelte:head><title>Documentation — WhatsApp Service</title></svelte:head>

{#snippet code(text: string, lang = "")}
    <div class="relative group">
        <pre class="bg-[#1d1f1c] text-[#e6e4dc] rounded-lg p-4 text-xs leading-relaxed overflow-x-auto" data-lang={lang}>{text}</pre>
        <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface rounded-md"><CopyButton value={text} /></div>
    </div>
{/snippet}

<div class="min-h-screen">
    <header class="h-14 border-b border-warm-border bg-surface/80 backdrop-blur sticky top-0 z-20">
        <div class="max-w-6xl mx-auto h-full px-4 flex items-center gap-4">
            <a href="{base}/" class="flex items-center gap-2 font-semibold text-sm"><MessageCircle class="w-5 h-5 text-forest" />WhatsApp Service</a>
            <span class="text-warm-muted text-sm">/ Documentation</span>
            <div class="flex-1"></div>
            <a href="/api-docs" class="btn-ghost btn-sm"><Code2 class="w-3.5 h-3.5" />Référence API</a>
            <a href="{base}/{auth.loggedIn ? 'dashboard' : 'dashboard'}" class="btn-primary btn-sm"><ArrowLeft class="w-3.5 h-3.5" />Dashboard</a>
        </div>
    </header>

    <div class="max-w-6xl mx-auto px-4 py-8 flex gap-10">
        <nav class="hidden lg:block w-48 shrink-0">
            <ul class="sticky top-20 space-y-1 text-sm">
                {#each sections as s}<li><a href="#{s.id}" class="block px-3 py-1.5 rounded-md text-warm-muted hover:text-warm-text hover:bg-subtle">{s.title}</a></li>{/each}
            </ul>
        </nav>

        <article class="flex-1 min-w-0 space-y-12 pb-24 text-sm leading-relaxed">
            <section id="demarrage" class="space-y-3 scroll-mt-20">
                <h1 class="text-2xl font-semibold">Documentation</h1>
                <p class="text-warm-muted">WhatsApp Service relie des numéros WhatsApp (comme WhatsApp Web) et expose une API REST pour envoyer et recevoir des messages. Trois étapes :</p>
                <ol class="list-decimal list-inside space-y-1">
                    <li>Obtenir une <b>clé API</b> (créée par l'administrateur, page <i>Tenants</i> ou <i>Clés API</i>).</li>
                    <li>Créer une <b>session</b> et scanner le QR code avec le téléphone.</li>
                    <li>Envoyer des messages via l'API et recevoir les réponses par <b>webhook</b>.</li>
                </ol>
                <p class="text-warm-muted">La référence complète (tous les champs, essais en direct) est sur <a href="/api-docs" class="text-forest hover:underline">/api-docs</a>.</p>
            </section>

            <section id="auth" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">Authentification</h2>
                <p>Chaque requête porte l'en-tête <code class="kbd">X-API-Key</code>. Une clé donne accès aux données de son tenant uniquement. La clé administrateur peut agir pour un tenant avec l'en-tête <code class="kbd">X-Tenant-Id</code>.</p>
                {@render code(ex.auth)}
            </section>

            <section id="sessions" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">Sessions</h2>
                <p>Une session = un numéro lié. Elle redémarre seule après un redémarrage du serveur et se reconnecte automatiquement en cas de coupure. Statuts : <code class="kbd">starting</code>, <code class="kbd">qr</code>, <code class="kbd">connected</code>, <code class="kbd">reconnecting</code>, <code class="kbd">disconnected</code>, <code class="kbd">logged_out</code>.</p>
                {@render code(ex.session)}
                <p class="text-warm-muted">Actions : <code class="kbd">POST /api/v1/sessions/:id/start | stop | logout</code>, <code class="kbd">PATCH</code> pour renommer, <code class="kbd">DELETE</code> pour supprimer. <i>stop</i> garde la liaison, <i>logout</i> délie l'appareil.</p>
            </section>

            <section id="envoi" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">Envoyer un message</h2>
                <p>L'envoi est asynchrone : l'API répond <code class="kbd">202</code> avec le message en statut <code class="kbd">queued</code>, puis il passe à <code class="kbd">sent</code> → <code class="kbd">delivered</code> → <code class="kbd">read</code> (ou <code class="kbd">failed</code> après plusieurs tentatives). Passez un <code class="kbd">idempotencyKey</code> pour pouvoir rejouer une requête sans doublon.</p>
                {@render code(ex.send)}
                <p><b>Boutons</b> : réponses rapides, liens, appel ou copie de code. Si l'appareil du destinataire ne les affiche pas, ils sont envoyés en texte numéroté.</p>
                {@render code(ex.buttons, "json")}
                <p><b>Programmation</b> : ajoutez <code class="kbd">scheduledAt</code>. Annulation : <code class="kbd">POST /api/v1/messages/:id/cancel</code>. Relance d'un échec : <code class="kbd">POST /api/v1/messages/:id/retry</code>.</p>
                {@render code(ex.schedule, "json")}
            </section>

            <section id="medias" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">Médias</h2>
                <p>Image, vidéo, audio (ou note vocale avec <code class="kbd">ptt: true</code>) et document. Taille max : 16 Mo par défaut. Les médias reçus sont stockés et accessibles via <code class="kbd">media.url</code> (lien signé, valable 7 jours) dans les webhooks.</p>
                {@render code(ex.media)}
            </section>

            <section id="diffusion" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">Diffusion</h2>
                <p>Un même message vers une liste de numéros, de contacts ou de tags (jusqu'à 1000). <code class="kbd">{"{{name}}"}</code> et <code class="kbd">{"{{phone}}"}</code> sont remplacés pour chaque destinataire. Le débit est limité pour protéger le numéro.</p>
                {@render code(ex.broadcast)}
            </section>

            <section id="reception" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">Recevoir (webhooks)</h2>
                <p>Événements : <code class="kbd">message.received</code>, <code class="kbd">message.sent</code>, <code class="kbd">message.delivered</code>, <code class="kbd">message.read</code>, <code class="kbd">message.failed</code>, <code class="kbd">session.status</code>. Votre serveur doit répondre en 2xx sous 10 s ; sinon la livraison est réessayée (délai croissant, 6 tentatives). L'historique est visible dans le dashboard et peut être rejoué.</p>
                {@render code(ex.webhook)}
                <p>Vérifiez toujours la signature avec le <b>corps brut</b> :</p>
                {@render code(ex.verify, "js")}
            </section>

            <section id="temps-reel" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">Temps réel (SSE)</h2>
                <p>Alternative aux webhooks pour un client connecté en permanence : un flux Server-Sent Events avec les mêmes événements.</p>
                {@render code(ex.sse)}
            </section>

            <section id="cli" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">CLI</h2>
                <p>Toutes les fonctions du dashboard sont disponibles en ligne de commande. Ajoutez <code class="kbd">--json</code> pour une sortie exploitable dans des scripts.</p>
                {@render code(ex.cli)}
            </section>

            <section id="erreurs" class="space-y-3 scroll-mt-20">
                <h2 class="text-lg font-semibold">Erreurs & limites</h2>
                <p>Les erreurs ont la forme <code class="kbd">{`{ "error": "message", "code": "CODE", "details": [...] }`}</code>.</p>
                <table class="w-full text-sm">
                    <tbody>
                        <tr><td class="td font-mono">400</td><td class="td">Requête invalide (détails par champ dans <code class="kbd">details</code>)</td></tr>
                        <tr><td class="td font-mono">401 / 403</td><td class="td">Clé absente, invalide, expirée, ou tenant suspendu</td></tr>
                        <tr><td class="td font-mono">404</td><td class="td">Ressource introuvable (ou appartenant à un autre tenant)</td></tr>
                        <tr><td class="td font-mono">409</td><td class="td">Conflit (ex : message déjà envoyé, limite de sessions)</td></tr>
                        <tr><td class="td font-mono">429</td><td class="td">Trop de requêtes (en-têtes <code class="kbd">x-ratelimit-*</code>)</td></tr>
                        <tr><td class="td font-mono">503</td><td class="td">Aucune session WhatsApp connectée pour envoyer</td></tr>
                    </tbody>
                </table>
            </section>
        </article>
    </div>
</div>
