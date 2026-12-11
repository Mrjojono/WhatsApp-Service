<script lang="ts">
    import { base } from "$app/paths";
    import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Building2, Contact, MessageSquare, Send, Smartphone, Webhook } from "lucide-svelte";
    import { api } from "$lib/api";
    import { auth, live, toastError } from "$lib/stores.svelte";
    import { messagePreview, phone, relative, STATUS } from "$lib/format";
    import type { Message, Session, Stats } from "$lib/types";
    import Badge from "$lib/components/Badge.svelte";
    import BarChart from "$lib/components/BarChart.svelte";
    import Composer from "$lib/components/Composer.svelte";
    import Drawer from "$lib/components/Drawer.svelte";
    import Skeleton from "$lib/components/Skeleton.svelte";
    import StatCard from "$lib/components/StatCard.svelte";

    let stats = $state<Stats | null>(null);
    let globalStats = $state<Stats | null>(null);
    let sessions = $state<Session[]>([]);
    let recent = $state<Message[]>([]);
    let days = $state(14);
    let composeOpen = $state(false);

    async function load() {
        try {
            const [s, sess, msgs] = await Promise.all([
                api.stats(days),
                api.sessions.list(),
                api.messages.list({ limit: 8 }),
            ]);
            stats = s;
            sessions = sess.sessions;
            recent = msgs.messages;
            if (auth.isAdmin) globalStats = await api.stats(days, true);
        } catch (e) {
            toastError(e);
        }
    }

    $effect(() => {
        void days;
        load();
    });

    // Rafraichissement leger sur evenement temps reel
    $effect(() => {
        let t: ReturnType<typeof setTimeout>;
        const off = live.on(() => {
            clearTimeout(t);
            t = setTimeout(load, 800);
        });
        return () => {
            off();
            clearTimeout(t);
        };
    });

    const connected = $derived(sessions.filter((s) => s.status === "connected").length);
    const sent = $derived(stats ? ["sent", "delivered", "read"].reduce((n, k) => n + (stats!.messagesByStatus[k] ?? 0), 0) : 0);
    const failed = $derived(stats?.messagesByStatus.failed ?? 0);
    const deliveryRate = $derived(sent + failed > 0 ? Math.round((sent / (sent + failed)) * 100) : null);
</script>

<div class="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h1 class="page-title">Bonjour 👋</h1>
            <p class="page-sub">Vue d'ensemble de {auth.me?.tenant.name === "__admin__" ? "l'administration" : auth.me?.tenant.name}</p>
        </div>
        <div class="flex gap-2">
            <select class="input w-auto text-xs" bind:value={days} aria-label="Période">
                <option value={7}>7 jours</option><option value={14}>14 jours</option><option value={30}>30 jours</option>
            </select>
            <button class="btn-primary" onclick={() => (composeOpen = true)}><Send class="w-4 h-4" />Nouveau message</button>
        </div>
    </div>

    {#if sessions.length === 0 && stats}
        <div class="card p-5 flex flex-wrap items-center gap-4 border-sage/50 bg-moss-light/40">
            <Smartphone class="w-8 h-8 text-forest" />
            <div class="flex-1 min-w-60">
                <p class="text-sm font-medium">Connectez votre premier WhatsApp</p>
                <p class="text-sm text-warm-muted">Créez une session et scannez le QR code pour commencer à envoyer et recevoir des messages.</p>
            </div>
            <a href="{base}/sessions?new=1" class="btn-primary">Connecter un numéro</a>
        </div>
    {/if}

    {#if !stats}
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {#each { length: 4 } as _}<div class="card p-5 space-y-3"><Skeleton width="90px" height="14px" /><Skeleton width="60px" height="28px" /></div>{/each}
        </div>
    {:else}
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Smartphone} label="Sessions" value="{connected}/{sessions.length}" sub="connectées" href="{base}/sessions" />
            <StatCard icon={MessageSquare} label="Messages" value={stats.daily.reduce((n, d) => n + d.outgoing + d.incoming, 0)} sub="sur {days} jours" href="{base}/messages" />
            <StatCard icon={Send} label="Distribution" value={deliveryRate === null ? "—" : `${deliveryRate} %`} sub="{failed} échec(s) sur la période" href="{base}/messages?status=failed" />
            {#if auth.isAdmin && globalStats}
                <StatCard icon={Building2} label="Tenants" value={globalStats.tenants ?? 0} sub="{globalStats.totals.messages} messages au total" href="{base}/tenants" />
            {:else}
                <StatCard icon={Contact} label="Contacts" value={stats.totals.contacts} sub="dans le carnet" href="{base}/contacts" />
            {/if}
        </div>

        {#if stats.totals.failedWebhookDeliveries24h > 0}
            <a href="{base}/webhooks" class="card px-4 py-3 flex items-center gap-3 border-danger/30 bg-danger-soft/50 text-sm hover:bg-danger-soft">
                <AlertTriangle class="w-4 h-4 text-danger" />
                <span><b>{stats.totals.failedWebhookDeliveries24h}</b> livraison(s) de webhook en échec ces dernières 24 h</span>
                <Webhook class="w-4 h-4 ml-auto text-warm-muted" />
            </a>
        {/if}

        <div class="grid lg:grid-cols-3 gap-4">
            <div class="card p-5 lg:col-span-2">
                <h2 class="text-sm font-medium mb-4">Messages par jour</h2>
                <BarChart data={stats.daily} />
            </div>

            <div class="card p-5">
                <div class="flex items-center justify-between mb-3">
                    <h2 class="text-sm font-medium">Sessions</h2>
                    <a href="{base}/sessions" class="text-xs text-forest hover:underline">Gérer</a>
                </div>
                {#if sessions.length === 0}
                    <p class="text-sm text-warm-muted py-6 text-center">Aucune session</p>
                {:else}
                    <ul class="space-y-2.5">
                        {#each sessions.slice(0, 6) as s}
                            <li class="flex items-center gap-3">
                                <span class="w-2 h-2 rounded-full shrink-0 {s.status === 'connected' ? 'bg-forest' : STATUS[s.status]?.tone === 'yellow' ? 'bg-warn' : 'bg-warm-border'}"></span>
                                <div class="min-w-0 flex-1">
                                    <p class="text-sm truncate">{s.name}</p>
                                    <p class="text-xs text-warm-muted">{s.phoneNumber ? `+${s.phoneNumber}` : "non liée"}</p>
                                </div>
                                <Badge status={s.status} />
                            </li>
                        {/each}
                    </ul>
                {/if}
            </div>
        </div>

        <div class="card">
            <div class="flex items-center justify-between px-5 py-4 border-b border-warm-border">
                <h2 class="text-sm font-medium">Activité récente</h2>
                <a href="{base}/messages" class="text-xs text-forest hover:underline">Tout voir</a>
            </div>
            {#if recent.length === 0}
                <p class="text-sm text-warm-muted py-10 text-center">Aucun message pour l'instant</p>
            {:else}
                <ul>
                    {#each recent as m}
                        <li class="flex items-center gap-3 px-5 py-3 border-b border-warm-border/60 last:border-0">
                            {#if m.direction === "incoming"}
                                <ArrowDownLeft class="w-4 h-4 text-info shrink-0" />
                            {:else}
                                <ArrowUpRight class="w-4 h-4 text-forest shrink-0" />
                            {/if}
                            <a href="{base}/inbox?chat={encodeURIComponent(m.chatId)}" class="text-sm font-medium w-36 truncate shrink-0 hover:text-forest">
                                {m.pushName ?? phone(m.chatId)}
                            </a>
                            <span class="text-sm text-warm-muted truncate flex-1">{messagePreview(m)}</span>
                            <Badge status={m.status} />
                            <span class="text-xs text-warm-muted w-24 text-right shrink-0 hidden sm:block">{relative(m.createdAt)}</span>
                        </li>
                    {/each}
                </ul>
            {/if}
        </div>
    {/if}
</div>

<Drawer open={composeOpen} title="Nouveau message" onClose={() => (composeOpen = false)} width="max-w-lg">
    <Composer onSent={() => { composeOpen = false; load(); }} />
</Drawer>
