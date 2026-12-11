<script lang="ts">
    /** Documentation : contenu redactionnel ici, exemples et composants dans lib/features/docs. */
    import {
        buildExamples,
        Codes,
        CodeSample,
        DocSection,
        DocsHeader,
        DocsNav,
        ERROR_CODES,
        MESSAGE_LIFECYCLE,
        SESSION_STATES,
        WEBHOOK_EVENT_IDS,
    } from "$lib/features/docs";

    const origin = typeof location !== "undefined" ? location.origin : "https://votre-serveur";
    const ex = buildExamples(origin);
</script>

<svelte:head><title>Documentation — WhatsApp Service</title></svelte:head>

<div class="docs">
    <DocsHeader />
    <div class="layout">
        <DocsNav />
        <article class="article">
            <DocSection id="demarrage" title="Documentation" main>
                <p class="muted">
                    WhatsApp Service relie des numéros WhatsApp (comme WhatsApp Web) et expose une API REST versionnée (<code class="kbd">/api/v1</code>) pour
                    envoyer et recevoir des messages. Trois étapes :
                </p>
                <ol class="steps">
                    <li>Obtenir une <b>clé API</b> (créée par l'administrateur, page <i>Tenants</i> ou <i>Clés API</i>).</li>
                    <li>Créer une <b>session</b> et scanner le QR code avec le téléphone.</li>
                    <li>Envoyer des messages via l'API et recevoir les réponses par <b>webhook</b>.</li>
                </ol>
                <p class="muted">La référence complète (tous les champs, essais en direct) est sur <a href="/api-docs" class="link">/api-docs</a>.</p>
            </DocSection>

            <DocSection id="format" title="Format des réponses">
                <p>
                    Toutes les réponses JSON ont la même enveloppe. Les listes paginées ajoutent <code class="kbd">meta</code>. Chaque réponse porte un en-tête
                    <code class="kbd">X-Request-Id</code>, repris dans les erreurs pour faciliter le diagnostic. Les dates sont en ISO 8601 UTC.
                </p>
                <CodeSample code={ex.envelope} />
            </DocSection>

            <DocSection id="auth" title="Authentification">
                <p>
                    Chaque requête porte l'en-tête <code class="kbd">X-API-Key</code>. Une clé n'accède qu'aux données de son tenant. La clé administrateur peut agir
                    pour un tenant avec l'en-tête <code class="kbd">X-Tenant-Id</code> ; les routes <code class="kbd">/api/admin</code> lui sont réservées.
                </p>
                <CodeSample code={ex.auth} />
            </DocSection>

            <DocSection id="sessions" title="Sessions">
                <p>
                    Une session = un numéro lié. Elle redémarre seule après un redémarrage du serveur et se reconnecte automatiquement en cas de coupure.
                    États : <Codes values={SESSION_STATES} />. L'historique des changements est sur <code class="kbd">GET /sessions/:id/events</code>.
                </p>
                <CodeSample code={ex.session} />
                <p class="muted">
                    Actions : <code class="kbd">POST /api/v1/sessions/:id/connect | disconnect | logout</code>, <code class="kbd">PATCH</code> pour renommer,
                    <code class="kbd">DELETE</code> pour supprimer. <i>disconnect</i> garde la liaison, <i>logout</i> délie l'appareil. Les identifiants WhatsApp
                    sont chiffrés au repos et ne sont jamais renvoyés par l'API.
                </p>
            </DocSection>

            <DocSection id="envoi" title="Envoyer un message">
                <p>
                    L'envoi est asynchrone : l'API répond <code class="kbd">202</code> avec le message en statut <code class="kbd">queued</code>, puis il passe par
                    <Codes values={MESSAGE_LIFECYCLE} separator=" → " /> (ou <code class="kbd">failed</code> après plusieurs tentatives). L'en-tête
                    <code class="kbd">Idempotency-Key</code> permet de rejouer une requête sans doublon.
                </p>
                <CodeSample code={ex.send} />
                <p><b>Boutons</b> : réponses rapides, liens, appel ou copie de code. Si l'appareil du destinataire ne les affiche pas, ils sont envoyés en texte numéroté.</p>
                <CodeSample code={ex.buttons} />
                <p>
                    <b>Programmation</b> : ajoutez <code class="kbd">scheduledAt</code>. Annulation : <code class="kbd">POST /api/v1/messages/:id/cancel</code>.
                    Relance d'un échec : <code class="kbd">POST /api/v1/messages/:id/retry</code>.
                </p>
                <CodeSample code={ex.schedule} />
            </DocSection>

            <DocSection id="medias" title="Médias">
                <p>
                    Image, vidéo, audio (ou note vocale avec <code class="kbd">ptt: true</code>) et document. Taille max : 16 Mo par défaut. Les médias reçus sont
                    stockés et accessibles via <code class="kbd">media.url</code> (lien signé, valable 7 jours) dans les webhooks.
                </p>
                <CodeSample code={ex.media} />
            </DocSection>

            <DocSection id="diffusion" title="Diffusion">
                <p>
                    Un même message vers une liste de numéros, de contacts ou de tags (jusqu'à 1000). <code class="kbd">{"{{name}}"}</code> et
                    <code class="kbd">{"{{phone}}"}</code> sont remplacés pour chaque destinataire. Le débit est limité pour protéger le numéro.
                </p>
                <CodeSample code={ex.broadcast} />
            </DocSection>

            <DocSection id="reception" title="Recevoir (webhooks)">
                <p>
                    Événements : <Codes values={WEBHOOK_EVENT_IDS} />. Votre serveur doit répondre en 2xx sous 10 s ; sinon la livraison est réessayée (délai
                    croissant, 6 tentatives). L'historique est visible dans le dashboard et peut être rejoué.
                </p>
                <CodeSample code={ex.webhook} />
                <p>Vérifiez toujours la signature avec le <b>corps brut</b> et refusez les horodatages trop anciens :</p>
                <CodeSample code={ex.verify} />
            </DocSection>

            <DocSection id="temps-reel" title="Temps réel (SSE)">
                <p>Alternative aux webhooks pour un client connecté en permanence : un flux Server-Sent Events avec les mêmes événements, au même format.</p>
                <CodeSample code={ex.sse} />
            </DocSection>

            <DocSection id="suivi" title="Consommation & audit">
                <p>
                    <code class="kbd">GET /usage</code> renvoie les volumes de la période (mois en cours par défaut) et les limites du tenant.
                    <code class="kbd">GET /audit-logs</code> liste les actions sensibles (clés, sessions, webhooks) avec leur auteur et leur IP.
                </p>
                <CodeSample code={ex.usage} />
            </DocSection>

            <DocSection id="cli" title="CLI">
                <p>Toutes les fonctions du dashboard sont disponibles en ligne de commande. Ajoutez <code class="kbd">--json</code> pour une sortie exploitable dans des scripts.</p>
                <CodeSample code={ex.cli} />
            </DocSection>

            <DocSection id="erreurs" title="Erreurs & limites">
                <p>Chaque erreur porte un <code class="kbd">code</code> stable, à utiliser dans votre logique plutôt que le message.</p>
                <table class="data-table errors">
                    <tbody>
                        {#each ERROR_CODES as [http, code, text] (http)}
                            <tr><td class="td mono">{http}</td><td class="td mono">{code}</td><td class="td">{text}</td></tr>
                        {/each}
                    </tbody>
                </table>
            </DocSection>
        </article>
    </div>
</div>

<style lang="postcss" src="./page.css"></style>
