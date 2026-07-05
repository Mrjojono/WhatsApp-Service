<script lang="ts">
    import { onMount } from "svelte";

    const sections = [
        { id: "auth", label: "Authentification" },
        { id: "sessions", label: "Sessions" },
        { id: "messages", label: "Messages" },
        { id: "interactive", label: "Boutons interactifs" },
        { id: "broadcast", label: "Diffusion" },
        { id: "scheduled", label: "Programmation" },
        { id: "contacts", label: "Contacts" },
        { id: "webhooks", label: "Webhooks" },
    ];

    let activeId = $state("auth");

    onMount(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        activeId = entry.target.id;
                    }
                }
            },
            { rootMargin: "-80px 0px -60% 0px" }
        );
        for (const { id } of sections) {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        }
        return () => observer.disconnect();
    });

    function scrollTo(id: string) {
        activeId = id;
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
    }
</script>

<svelte:head>
    <title>Documentation API - WhatsApp Service</title>
</svelte:head>

<div class="flex gap-8 py-8 px-4 sm:px-6 max-w-6xl mx-auto">
    <!-- Sidebar nav -->
    <nav class="hidden lg:block w-56 shrink-0">
        <div class="sticky top-24 space-y-1">
            <p class="text-xs font-semibold text-warm-text uppercase tracking-wider mb-3">Documentation</p>
            {#each sections as { id, label }}
                <button
                    onclick={() => scrollTo(id)}
                    class="block w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors"
                    class:text-forest={activeId === id}
                    class:font-medium={activeId === id}
                    class:text-warm-muted={activeId !== id}
                    class:hover:text-warm-text={activeId !== id}
                >
                    {label}
                </button>
            {/each}
            <a
                href="/"
                class="block text-sm px-3 py-1.5 text-warm-muted hover:text-forest transition-colors mt-4 border-t border-warm-border pt-4"
            >
                &larr; Accueil
            </a>
        </div>
    </nav>

    <!-- Content -->
    <div class="flex-1 min-w-0 max-w-3xl">
        <div class="mb-8">
            <div class="flex items-center gap-3 mb-1">
                <div class="w-8 h-8 rounded-lg bg-moss-light flex items-center justify-center">
                    <span class="text-forest text-sm font-bold">API</span>
                </div>
                <div>
                    <h1 class="text-xl font-semibold text-warm-text">Documentation API</h1>
                    <p class="text-sm text-warm-muted">WhatsApp Multi-Tenant Service</p>
                </div>
            </div>
            <!-- Mobile nav -->
            <div class="lg:hidden mt-4 flex gap-1.5 overflow-x-auto pb-2 scrollbar-none">
                {#each sections as { id, label }}
                    <button
                        onclick={() => scrollTo(id)}
                        class="shrink-0 text-xs px-3 py-1.5 rounded-full border transition-colors"
                        class:bg-forest={activeId === id}
                        class:text-white={activeId === id}
                        class:border-forest={activeId === id}
                        class:border-warm-border={activeId !== id}
                        class:text-warm-muted={activeId !== id}
                    >
                        {label}
                    </button>
                {/each}
            </div>
        </div>

        <section id="auth" class="mb-10">
            <h2 class="text-lg font-semibold text-warm-text mb-3">Authentification</h2>
            <p class="text-sm text-warm-muted mb-3">
                Toutes les requêtes API nécessitent une clé API transmise via l'en-tête <code class="text-forest font-mono text-xs bg-moss-light px-1.5 py-0.5 rounded">X-API-Key</code>.
            </p>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-warm-muted"># Header requis</span>
X-API-Key: sk_votre_cle_api</pre>
        </section>

        <section id="sessions" class="mb-10">
            <h2 class="text-lg font-semibold text-warm-text mb-3">Sessions WhatsApp</h2>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Démarrer une session</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-green-600">POST</span> /api/v1/sessions/start
<span class="text-warm-muted">Content-Type: application/json</span>

&#123;
    "sessionId": "mon-session" <span class="text-warm-muted">// optionnel</span>
&#125;</pre>

            <div class="bg-[#F5F3EE] rounded-xl p-4 mt-2 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-warm-muted">// Réponse (200)</span>
&#123;
    "sessionId": "mon-session",
    "status": "connecting",
    "qrCode": "data:image/png;base64,...",
    "message": "Session demarree. Scannez le QR code."
&#125;</div>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Lister les sessions</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-blue-600">GET</span> /api/v1/sessions</pre>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Obtenir le QR code</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-blue-600">GET</span> /api/v1/sessions/qr?sessionId=mon-session</pre>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Arrêter une session</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-orange-600">POST</span> /api/v1/sessions/stop
&#123; "sessionId": "mon-session" &#125;</pre>
        </section>

        <section id="messages" class="mb-10">
            <h2 class="text-lg font-semibold text-warm-text mb-3">Envoyer un message</h2>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-green-600">POST</span> /api/v1/messages
&#123;
    "to": "22890123456",
    "text": "Bonjour !",
    "sessionId": "mon-session", <span class="text-warm-muted">// optionnel</span>
    "scheduledAt": "2026-07-06T10:00:00.000Z" <span class="text-warm-muted">// optionnel</span>
&#125;</pre>

            <div class="bg-[#F5F3EE] rounded-xl p-4 mt-2 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-warm-muted">// Réponse (200)</span>
&#123;
    "success": true,
    "messageId": "uuid",
    "status": "queued"
&#125;</div>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Envoyer une image</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-green-600">POST</span> /api/v1/messages
&#123;
    "to": "22890123456",
    "text": "Description",
    "type": "image",
    "mediaUrl": "https://exemple.com/photo.jpg"
&#125;</pre>
        </section>

        <section id="interactive" class="mb-10">
            <h2 class="text-lg font-semibold text-warm-text mb-3">Boutons interactifs</h2>
            <p class="text-sm text-warm-muted mb-3">
                Ajoutez jusqu'à 3 boutons cliquables à vos messages. Supporte 4 types : réponse rapide, lien URL, appel et copie.
            </p>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Types de boutons</h3>
            <div class="bg-white border border-warm-border rounded-xl overflow-hidden text-sm mb-4">
                <table class="w-full">
                    <thead>
                        <tr class="bg-[#F5F3EE] text-xs text-warm-muted uppercase">
                            <th class="text-left px-4 py-2">Type</th>
                            <th class="text-left px-4 py-2">Champs</th>
                            <th class="text-left px-4 py-2">Action</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-warm-border">
                        <tr>
                            <td class="px-4 py-2 font-mono text-xs text-forest">quick_reply</td>
                            <td class="px-4 py-2 text-xs text-warm-muted"><code>id</code>, <code>text</code></td>
                            <td class="px-4 py-2 text-xs text-warm-muted">Envoie une réponse avec l'id</td>
                        </tr>
                        <tr>
                            <td class="px-4 py-2 font-mono text-xs text-forest">cta_url</td>
                            <td class="px-4 py-2 text-xs text-warm-muted"><code>text</code>, <code>url</code></td>
                            <td class="px-4 py-2 text-xs text-warm-muted">Ouvre un lien externe</td>
                        </tr>
                        <tr>
                            <td class="px-4 py-2 font-mono text-xs text-forest">cta_call</td>
                            <td class="px-4 py-2 text-xs text-warm-muted"><code>text</code>, <code>phoneNumber</code></td>
                            <td class="px-4 py-2 text-xs text-warm-muted">Lance un appel téléphonique</td>
                        </tr>
                        <tr>
                            <td class="px-4 py-2 font-mono text-xs text-forest">cta_copy</td>
                            <td class="px-4 py-2 text-xs text-warm-muted"><code>text</code>, <code>copyCode</code></td>
                            <td class="px-4 py-2 text-xs text-warm-muted">Copie un texte dans le presse-papier</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Exemple : Réponse rapide + Lien</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-green-600">POST</span> /api/v1/messages
&#123;
    "to": "22890123456",
    "text": "Bienvenue sur notre service !",
    "footer": "Choisissez une option :",
    "buttons": [
        &#123; "type": "quick_reply", "id": "help", "text": "Aide" &#125;,
        &#123; "type": "cta_url", "text": "Site web", "url": "https://exemple.com" &#125;,
        &#123; "type": "cta_call", "text": "Appeler", "phoneNumber": "+22890123456" &#125;
    ]
&#125;</pre>

            <p class="text-sm text-warm-muted mt-3">
                Lorsque l'utilisateur clique sur un bouton de type <code class="text-forest font-mono text-xs bg-moss-light px-1.5 py-0.5 rounded">quick_reply</code>, votre webhook recevra un événement <code class="text-forest font-mono text-xs bg-moss-light px-1.5 py-0.5 rounded">message.received</code> contenant le <code class="text-forest font-mono text-xs bg-moss-light px-1.5 py-0.5 rounded">selectedButtonId</code> dans les métadonnées.
            </p>
            <div class="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800 mt-2">
                <strong>Note :</strong> Les boutons interactifs nécessitent un <strong>compte WhatsApp Business</strong>. Sur un compte personnel, le message est livré mais les boutons ne sont pas affichés.
            </div>
            <p class="text-sm text-warm-muted mt-2">
                <strong>Limites :</strong> 3 boutons maximum, 20 caractères par texte.
            </p>
        </section>

        <section id="broadcast" class="mb-10">
            <h2 class="text-lg font-semibold text-warm-text mb-3">Diffusion (Broadcast)</h2>
            <p class="text-sm text-warm-muted mb-3">
                Envoyez un même message à plusieurs destinataires en une seule requête.
            </p>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-green-600">POST</span> /api/v1/messages/broadcast
&#123;
    "to": ["22890123456", "22898765432"],
    "text": "Message diffusé",
    "sessionId": "mon-session" <span class="text-warm-muted">// optionnel</span>
&#125;</pre>
            <div class="bg-[#F5F3EE] rounded-xl p-4 mt-2 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-warm-muted">// Réponse (200)</span>
&#123;
    "success": true,
    "broadcastId": "uuid",
    "total": 2,
    "status": "queued"
&#125;</div>
        </section>

        <section id="scheduled" class="mb-10">
            <h2 class="text-lg font-semibold text-warm-text mb-3">Messages programmés</h2>
            <p class="text-sm text-warm-muted mb-3">
                Planifiez l'envoi d'un message à une date ultérieure en ajoutant le champ <code class="text-forest font-mono text-xs bg-moss-light px-1.5 py-0.5 rounded">scheduledAt</code> (format ISO 8601).
            </p>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-green-600">POST</span> /api/v1/messages
&#123;
    "to": "22890123456",
    "text": "Message programmé",
    "scheduledAt": "2026-07-06T14:30:00.000Z"
&#125;</pre>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Lister les programmations</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-blue-600">GET</span> /api/v1/messages/scheduled</pre>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Annuler une programmation</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-red-600">DELETE</span> /api/v1/messages/scheduled/:id</pre>
        </section>

        <section id="contacts" class="mb-10">
            <h2 class="text-lg font-semibold text-warm-text mb-3">Contacts</h2>
            <p class="text-sm text-warm-muted mb-3">
                Gérez un carnet d'adresses pour éviter de saisir les numéros manuellement.
            </p>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Créer un contact</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-green-600">POST</span> /api/v1/contacts
&#123; "name": "Jean Dupont", "phone": "22890123456" &#125;</pre>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Lister les contacts</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-blue-600">GET</span> /api/v1/contacts</pre>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Rechercher</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-blue-600">GET</span> /api/v1/contacts/search?q=jean</pre>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Supprimer</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-red-600">DELETE</span> /api/v1/contacts/:id</pre>
        </section>

        <section id="webhooks" class="mb-10">
            <h2 class="text-lg font-semibold text-warm-text mb-3">Webhooks</h2>
            <p class="text-sm text-warm-muted mb-3">
                Recevez les événements WhatsApp en temps réel sur votre serveur.
            </p>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Événements disponibles</h3>
            <div class="bg-white border border-warm-border rounded-xl overflow-hidden text-sm">
                <table class="w-full">
                    <thead>
                        <tr class="bg-[#F5F3EE] text-xs text-warm-muted uppercase">
                            <th class="text-left px-4 py-2">Événement</th>
                            <th class="text-left px-4 py-2">Description</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-warm-border">
                        <tr><td class="px-4 py-2 font-mono text-xs text-forest">message.received</td><td class="px-4 py-2 text-xs text-warm-muted">Message entrant</td></tr>
                        <tr><td class="px-4 py-2 font-mono text-xs text-forest">message.sent</td><td class="px-4 py-2 text-xs text-warm-muted">Message envoyé</td></tr>
                        <tr><td class="px-4 py-2 font-mono text-xs text-forest">session.status</td><td class="px-4 py-2 text-xs text-warm-muted">Changement de statut session</td></tr>
                    </tbody>
                </table>
            </div>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Créer un webhook</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto"><span class="text-green-600">POST</span> /api/v1/webhooks
&#123;
    "url": "https://mon-serveur.com/webhook",
    "events": ["message.received", "message.sent", "session.status"],
    "secret": "mon-secret" <span class="text-warm-muted">// optionnel</span>
&#125;</pre>

            <h3 class="text-sm font-medium text-warm-text mt-4 mb-2">Payload d'exemple</h3>
            <pre class="bg-[#F5F3EE] rounded-xl p-4 text-xs font-mono text-warm-text overflow-x-auto">&#123;
    "event": "message.received",
    "tenantId": "tenant-uuid",
    "data": &#123;
        "from": "22890123456",
        "text": "Bonjour",
        "messageId": "whatsapp-id",
        "timestamp": 1689000000
    &#125;,
    "sentAt": "2026-07-05T12:00:00.000Z"
&#125;</pre>
        </section>

        <div class="border-t border-warm-border pt-6 text-center text-xs text-warm-muted">
            <p>WhatsApp Service &mdash; Documentation API</p>
        </div>
    </div>
</div>
