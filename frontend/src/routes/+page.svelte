<script lang="ts">
    import {
        MessageCircle,
        ArrowRight,
        Globe,
        BookOpen,
        Smartphone,
        Webhook,
        Calendar,
        Users,
        Route,
    } from "lucide-svelte";
</script>

<svelte:head>
    <title>WhatsApp Service — API Multi-Tenant</title>
    <meta
        name="description"
        content="Gérez des sessions WhatsApp multiples avec une API REST simple et des webhooks en temps réel."
    />
</svelte:head>

<div class="min-h-screen bg-cream">
    <!-- Nav -->
    <header
        class="sticky top-0 z-40 bg-cream/80 backdrop-blur-sm border-b border-warm-border"
    >
        <div
            class="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between"
        >
            <a
                href="/"
                class="flex items-center gap-2 text-warm-text font-semibold text-sm"
            >
                <MessageCircle class="w-5 h-5 text-forest" />
                WhatsApp Service
            </a>
            <nav class="flex items-center gap-6 text-sm">
                <a
                    href="/docs"
                    class="text-warm-muted hover:text-warm-text transition-colors"
                    >Documentation</a
                >
                <a
                    href="https://github.com/Mrjojono/WhatsApp-Service"
                    class="text-warm-muted hover:text-warm-text transition-colors flex items-center gap-1"
                >
                    <Globe class="w-4 h-4" /> GitHub
                </a>
                <a
                    href="/dashboard"
                    class="px-4 py-1.5 bg-forest text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
                >
                    Dashboard
                </a>
            </nav>
        </div>
    </header>

    <main>
        <!-- Hero -->
        <section class="max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
            <h1
                class="text-4xl sm:text-5xl font-bold text-warm-text leading-tight text-balance"
            >
                WhatsApp Multi-Tenant<br />
                <span class="text-forest">API</span>
            </h1>
            <p
                class="mt-5 text-base sm:text-lg text-warm-muted max-w-2xl mx-auto leading-relaxed text-balance"
            >
                Gérez des sessions WhatsApp multiples avec une API REST simple.
                Webhooks en temps réel, messages programmés, fichiers
                multimédia.
            </p>
            <div class="mt-8 flex items-center justify-center gap-4">
                <a
                    href="/dashboard"
                    class="px-6 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                    Accéder au Dashboard <ArrowRight class="w-4 h-4" />
                </a>
                <a
                    href="/docs"
                    class="px-6 py-2.5 border border-warm-border text-warm-text text-sm font-medium rounded-lg hover:bg-white transition-colors"
                >
                    Documentation API
                </a>
            </div>
        </section>

        <!-- Features -->
        <section class="max-w-6xl mx-auto px-6 pb-20">
            <h2 class="text-2xl font-semibold text-warm-text text-center mb-10">
                Pourquoi WhatsApp Service ?
            </h2>
            <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {#each [{ icon: Smartphone, title: "Multi-Tenant", desc: "Sessions WhatsApp isolées par tenant. Chaque équipe ou client a son propre environnement." }, { icon: Route, title: "API RESTful", desc: "Envoi et réception de messages via une API REST simple. Intégration rapide dans vos applications." }, { icon: Webhook, title: "Webhooks Temps Réel", desc: "Recevez les événements WhatsApp en direct sur votre serveur via des webhooks configurables." }, { icon: Calendar, title: "Messages Programmés", desc: "Planifiez l'envoi de messages à une date ultérieure avec BullMQ." }, { icon: Users, title: "Contacts & Groupes", desc: "Gérez un carnet d'adresses et envoyez des messages à des groupes WhatsApp." }, { icon: MessageCircle, title: "Fichiers Multimédia", desc: "Envoyez des images, documents et pièces jointes avec vos messages." }] as feat}
                    <div
                        class="bg-white rounded-xl border border-warm-border p-6 hover:shadow-sm transition-shadow"
                    >
                        <feat.icon class="w-8 h-8 text-forest mb-4" />
                        <h3 class="text-sm font-semibold text-warm-text">
                            {feat.title}
                        </h3>
                        <p
                            class="text-sm text-warm-muted mt-1.5 leading-relaxed"
                        >
                            {feat.desc}
                        </p>
                    </div>
                {/each}
            </div>
        </section>

        <!-- How it works -->
        <section class="max-w-4xl mx-auto px-6 pb-20">
            <h2 class="text-2xl font-semibold text-warm-text text-center mb-10">
                Comment ça marche
            </h2>
            <div class="grid sm:grid-cols-3 gap-8">
                {#each [{ step: "01", title: "Créez une session", desc: "Scannez le QR code avec WhatsApp pour connecter votre numéro." }, { step: "02", title: "Utilisez l'API REST", desc: "Envoyez et recevez des messages via des appels HTTP simples." }, { step: "03", title: "Intégrez les webhooks", desc: "Recevez les événements en temps réel sur votre serveur." }] as item}
                    <div class="text-center">
                        <div
                            class="w-10 h-10 rounded-full bg-moss-light text-forest text-sm font-bold flex items-center justify-center mx-auto mb-4"
                        >
                            {item.step}
                        </div>
                        <h3 class="text-sm font-semibold text-warm-text">
                            {item.title}
                        </h3>
                        <p
                            class="text-sm text-warm-muted mt-1.5 leading-relaxed"
                        >
                            {item.desc}
                        </p>
                    </div>
                {/each}
            </div>
        </section>

        <!-- Quick Start -->
        <section class="max-w-4xl mx-auto px-6 pb-20">
            <h2 class="text-2xl font-semibold text-warm-text text-center mb-6">
                Démarrage Rapide
            </h2>
            <div class="bg-[#1B1B1A] rounded-xl p-5 overflow-x-auto">
                <pre
                    class="text-sm font-mono text-green-400 leading-relaxed"><span
                        class="text-warm-muted"
                        ># Envoyer un message WhatsApp</span
                    >
curl -X POST https://api.exemple.com/api/v1/messages \
  -H "X-API-Key: sk_votre_cle_api" \
  -H "Content-Type: application/json" \
  -d '&#123;
    "to": "22890123456",
    "text": "Bonjour depuis l'API !"
  &#125;'</pre>
            </div>
            <p class="text-sm text-warm-muted text-center mt-4">
                <a href="/docs" class="text-forest hover:underline font-medium"
                    >Consultez la documentation complète →</a
                >
            </p>
        </section>
    </main>

    <!-- Footer -->
    <footer
        class="border-t border-warm-border py-8 text-center text-sm text-warm-muted"
    >
        <div class="max-w-6xl mx-auto px-6 flex items-center justify-between">
            <p>WhatsApp Service &copy; 2026</p>
            <div class="flex items-center gap-4">
                <a
                    href="/docs"
                    class="hover:text-forest transition-colors flex items-center gap-1"
                >
                    <BookOpen class="w-4 h-4" /> Docs
                </a>
                <a
                    href="https://github.com/Mrjojono/WhatsApp-Service"
                    class="hover:text-forest transition-colors flex items-center gap-1"
                >
                    <Globe class="w-4 h-4" /> GitHub
                </a>
            </div>
        </div>
    </footer>
</div>
