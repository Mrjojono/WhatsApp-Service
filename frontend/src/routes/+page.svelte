<script lang="ts">
    import { base } from "$app/paths";
    import { ArrowRight, Building2, CalendarClock, Code2, Image, Inbox, MessageCircle, Radio, ShieldCheck, Terminal, Webhook } from "lucide-svelte";
    import { auth } from "$lib/stores.svelte";

    const features = [
        { icon: Inbox, title: "Boîte de réception", text: "Répondez à vos clients depuis le dashboard, en temps réel, avec médias et accusés de lecture." },
        { icon: Webhook, title: "Webhooks signés", text: "Messages reçus, statuts de livraison et de lecture envoyés à votre serveur, avec relances et historique." },
        { icon: Radio, title: "Diffusions", text: "Un message personnalisé à des centaines de contacts ciblés par tags, avec débit maîtrisé." },
        { icon: CalendarClock, title: "Programmation", text: "Planifiez vos rappels et relances ; annulez ou relancez à tout moment." },
        { icon: Image, title: "Médias & boutons", text: "Images, documents, notes vocales, localisation et boutons interactifs." },
        { icon: Building2, title: "Multi-clients", text: "Tenants isolés, clés API révocables, limites par client, administration centralisée." },
    ];
</script>

<svelte:head><title>WhatsApp Service — API WhatsApp auto-hébergée</title></svelte:head>

<div class="min-h-screen flex flex-col">
    <header class="h-16 border-b border-warm-border">
        <div class="max-w-6xl mx-auto h-full px-4 flex items-center gap-6">
            <a href="{base}/" class="flex items-center gap-2 font-semibold"><MessageCircle class="w-5 h-5 text-forest" />WhatsApp Service</a>
            <div class="flex-1"></div>
            <a href="{base}/docs" class="text-sm text-warm-muted hover:text-warm-text hidden sm:block">Documentation</a>
            <a href="/api-docs" class="text-sm text-warm-muted hover:text-warm-text hidden sm:block">API</a>
            <a href="{base}/dashboard" class="btn-primary btn-sm">{auth.loggedIn ? "Dashboard" : "Se connecter"}</a>
        </div>
    </header>

    <main class="flex-1">
        <section class="max-w-6xl mx-auto px-4 pt-20 pb-16 grid lg:grid-cols-2 gap-12 items-center">
            <div>
                <p class="text-xs font-medium text-forest uppercase tracking-wider mb-4">Auto-hébergé · Open source</p>
                <h1 class="text-4xl sm:text-5xl font-semibold leading-tight tracking-tight">Votre WhatsApp, piloté par API.</h1>
                <p class="text-lg text-warm-muted mt-5 max-w-lg">Liez un numéro en scannant un QR code, puis envoyez et recevez des messages depuis vos applications, votre terminal ou le dashboard.</p>
                <div class="flex flex-wrap gap-3 mt-8">
                    <a href="{base}/dashboard" class="btn-primary">Ouvrir le dashboard <ArrowRight class="w-4 h-4" /></a>
                    <a href="{base}/docs" class="btn-secondary">Lire la documentation</a>
                </div>
            </div>
            <div class="card p-1 shadow-xl">
                <div class="flex gap-1.5 px-3 py-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-warm-border"></span><span class="w-2.5 h-2.5 rounded-full bg-warm-border"></span><span class="w-2.5 h-2.5 rounded-full bg-warm-border"></span>
                </div>
                <pre class="bg-[#1d1f1c] text-[#e6e4dc] rounded-lg p-5 text-xs leading-relaxed overflow-x-auto"><span class="text-[#8a8f86]">$ curl -X POST /api/v1/messages \</span>
<span class="text-[#8a8f86]">    -H "X-API-Key: sk_..." \</span>
<span class="text-[#8a8f86]">    -d '</span>{`{ "to": "22890123456",
         "text": "Votre commande est prête 🎉",
         "buttons": [{ "id": "ok", "text": "Merci !" }] }`}<span class="text-[#8a8f86]">'</span>

<span class="text-[#8cc850]">202</span> {`{ "message": { "status": "queued" } }`}
<span class="text-[#8a8f86]">… webhook</span> <span class="text-[#78aff0]">message.read</span> <span class="text-[#8a8f86]">✓✓</span></pre>
            </div>
        </section>

        <section class="border-t border-warm-border bg-surface">
            <div class="max-w-6xl mx-auto px-4 py-16">
                <h2 class="text-2xl font-semibold mb-10">Tout ce qu'il faut pour un usage pro</h2>
                <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
                    {#each features as f}
                        <div>
                            <f.icon class="w-5 h-5 text-forest mb-3" />
                            <h3 class="text-sm font-semibold">{f.title}</h3>
                            <p class="text-sm text-warm-muted mt-1 leading-relaxed">{f.text}</p>
                        </div>
                    {/each}
                </div>
            </div>
        </section>

        <section class="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-3 gap-6">
            <div class="flex gap-3"><Code2 class="w-5 h-5 text-forest shrink-0" /><p class="text-sm"><b>API REST documentée</b><br /><span class="text-warm-muted">Référence OpenAPI interactive sur /api-docs.</span></p></div>
            <div class="flex gap-3"><Terminal class="w-5 h-5 text-forest shrink-0" /><p class="text-sm"><b>CLI wsvc</b><br /><span class="text-warm-muted">QR code dans le terminal, envoi, suivi en direct.</span></p></div>
            <div class="flex gap-3"><ShieldCheck class="w-5 h-5 text-forest shrink-0" /><p class="text-sm"><b>Vos données chez vous</b><br /><span class="text-warm-muted">PostgreSQL + Redis, rien ne transite par un tiers.</span></p></div>
        </section>
    </main>

    <footer class="border-t border-warm-border">
        <div class="max-w-6xl mx-auto px-4 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-warm-muted">
            <span>WhatsApp Service — non affilié à WhatsApp ni Meta.</span>
            <div class="flex gap-4">
                <a href="{base}/docs" class="hover:text-forest">Documentation</a>
                <a href="https://github.com/Mrjojono/WhatsApp-Service" class="hover:text-forest" target="_blank" rel="noreferrer">GitHub</a>
            </div>
        </div>
    </footer>
</div>
