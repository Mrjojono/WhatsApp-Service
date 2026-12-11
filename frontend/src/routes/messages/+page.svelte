<script lang="ts">
    import { base } from "$app/paths";
    import { page as pageState } from "$app/state";
    import { ArrowDownLeft, ArrowUpRight, Ban, MessageSquare, Radio, RefreshCw, RotateCcw, Search, Send } from "lucide-svelte";
    import { api } from "$lib/api";
    import { confirm, live, toast, toastError } from "$lib/stores.svelte";
    import { dateTime, MESSAGE_TYPES, messagePreview, phone, relative } from "$lib/format";
    import type { Message } from "$lib/types";
    import Badge from "$lib/components/Badge.svelte";
    import Composer from "$lib/components/Composer.svelte";
    import Drawer from "$lib/components/Drawer.svelte";
    import EmptyState from "$lib/components/EmptyState.svelte";
    import MediaPreview from "$lib/components/MediaPreview.svelte";
    import Pagination from "$lib/components/Pagination.svelte";

    type Tab = "all" | "outgoing" | "incoming" | "scheduled" | "failed";
    const initialStatus = pageState.url.searchParams.get("status");
    let tab = $state<Tab>(initialStatus === "failed" ? "failed" : initialStatus === "scheduled" ? "scheduled" : "all");
    let q = $state("");
    let p = $state(1);
    let data = $state<{ messages: Message[]; total: number; totalPages: number } | null>(null);
    let detail = $state<Message | null>(null);
    let broadcast = $state<{ total: number; byStatus: Record<string, number> } | null>(null);
    let compose = $state<"single" | "broadcast" | null>(null);

    const tabs: Array<{ id: Tab; label: string }> = [
        { id: "all", label: "Tous" },
        { id: "outgoing", label: "Envoyés" },
        { id: "incoming", label: "Reçus" },
        { id: "scheduled", label: "Programmés" },
        { id: "failed", label: "Échecs" },
    ];

    async function load() {
        try {
            data = await api.messages.list({
                page: p,
                limit: 25,
                q: q || undefined,
                direction: tab === "outgoing" || tab === "incoming" ? tab : undefined,
                status: tab === "scheduled" ? "scheduled" : tab === "failed" ? "failed" : tab === "all" ? undefined : undefined,
            });
        } catch (e) {
            toastError(e);
        }
    }

    let timer: ReturnType<typeof setTimeout>;
    $effect(() => {
        void tab;
        void p;
        void q;
        clearTimeout(timer);
        timer = setTimeout(load, 200);
    });
    $effect(() => live.on((e) => e.event.startsWith("message.") && load()));

    async function openDetail(m: Message) {
        detail = m;
        broadcast = null;
        if (m.broadcastId) broadcast = await api.messages.broadcastSummary(m.broadcastId).catch(() => null);
    }

    async function cancel(m: Message) {
        const ok = await confirm({ title: "Annuler ce message ?", message: "Il ne sera pas envoyé.", confirmLabel: "Annuler le message", danger: true });
        if (!ok) return;
        try {
            detail = (await api.messages.cancel(m.id)).message;
            toast("Message annulé", "success");
            load();
        } catch (e) {
            toastError(e);
        }
    }

    async function retry(m: Message) {
        try {
            detail = (await api.messages.retry(m.id)).message;
            toast("Message relancé", "success");
            load();
        } catch (e) {
            toastError(e);
        }
    }

    async function cancelBroadcast(id: string) {
        const ok = await confirm({ title: "Annuler la diffusion ?", message: "Les envois pas encore partis seront annulés.", danger: true, confirmLabel: "Annuler les envois" });
        if (!ok) return;
        const res = await api.messages.cancelBroadcast(id).catch(toastError);
        if (res) toast(`${res.cancelled} envoi(s) annulé(s)`, "success");
        load();
    }
</script>

<div class="p-4 lg:p-6 max-w-7xl mx-auto space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h1 class="page-title">Messages</h1>
            <p class="page-sub">Historique complet, envois programmés et échecs.</p>
        </div>
        <div class="flex gap-2">
            <button class="btn-secondary" onclick={() => (compose = "broadcast")}><Radio class="w-4 h-4" />Diffusion</button>
            <button class="btn-primary" onclick={() => (compose = "single")}><Send class="w-4 h-4" />Nouveau message</button>
        </div>
    </div>

    <div class="flex flex-wrap items-center gap-3">
        <div class="flex gap-1 p-1 bg-subtle rounded-lg overflow-x-auto">
            {#each tabs as t}
                <button class="tab {tab === t.id ? 'tab-active' : ''}" onclick={() => { tab = t.id; p = 1; }}>{t.label}</button>
            {/each}
        </div>
        <div class="relative flex-1 min-w-48 max-w-sm">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-warm-muted" />
            <input class="input pl-9" placeholder="Rechercher dans le texte" bind:value={q} oninput={() => (p = 1)} />
        </div>
        <button class="icon-btn" onclick={load} aria-label="Rafraîchir"><RefreshCw class="w-4 h-4" /></button>
    </div>

    <div class="card overflow-hidden">
        {#if data && data.messages.length === 0}
            <EmptyState icon={MessageSquare} title="Aucun message" text={q ? "Aucun message ne correspond à la recherche." : "Rien à afficher dans cet onglet."} />
        {:else}
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr>
                            <th class="th w-8"></th>
                            <th class="th">Correspondant</th>
                            <th class="th">Message</th>
                            <th class="th hidden md:table-cell">Type</th>
                            <th class="th">Statut</th>
                            <th class="th text-right">{tab === "scheduled" ? "Prévu" : "Date"}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each data?.messages ?? [] as m (m.id)}
                            <tr class="hover:bg-subtle/50 cursor-pointer" onclick={() => openDetail(m)}>
                                <td class="td pr-0">
                                    {#if m.direction === "incoming"}<ArrowDownLeft class="w-4 h-4 text-info" />{:else}<ArrowUpRight class="w-4 h-4 text-forest" />{/if}
                                </td>
                                <td class="td">
                                    <p class="font-medium truncate max-w-40">{m.pushName ?? phone(m.chatId)}</p>
                                    {#if m.pushName}<p class="text-xs text-warm-muted">{phone(m.chatId)}</p>{/if}
                                </td>
                                <td class="td max-w-md"><p class="truncate text-warm-muted">{messagePreview(m)}</p>
                                    {#if m.broadcastId}<span class="text-[10px] text-warm-muted inline-flex items-center gap-1"><Radio class="w-3 h-3" />diffusion</span>{/if}
                                </td>
                                <td class="td hidden md:table-cell text-xs text-warm-muted">{MESSAGE_TYPES[m.type] ?? m.type}</td>
                                <td class="td"><Badge status={m.status} /></td>
                                <td class="td text-right text-xs text-warm-muted whitespace-nowrap" title={dateTime(m.createdAt)}>
                                    {tab === "scheduled" ? dateTime(m.scheduledAt) : relative(m.createdAt)}
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
            {#if data}<Pagination page={p} totalPages={data.totalPages} total={data.total} onPageChange={(n) => (p = n)} />{/if}
        {/if}
    </div>
</div>

<Drawer open={!!detail} title="Détail du message" subtitle={detail?.id} onClose={() => (detail = null)}>
    {#if detail}
        <div class="space-y-5 text-sm">
            <div class="flex items-center gap-2">
                <Badge status={detail.status} />
                <span class="text-xs text-warm-muted">{detail.direction === "incoming" ? "Reçu" : "Envoyé"} · {MESSAGE_TYPES[detail.type] ?? detail.type}</span>
            </div>
            {#if detail.error}<p class="text-xs bg-danger-soft text-danger rounded-lg px-3 py-2">{detail.error}</p>{/if}
            {#if detail.media}<MediaPreview media={detail.media} />{/if}
            {#if detail.body}<p class="whitespace-pre-wrap bg-subtle rounded-lg p-3">{detail.body}</p>{/if}

            <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-xs">
                <dt class="text-warm-muted">Correspondant</dt>
                <dd><a class="text-forest hover:underline" href="{base}/inbox?chat={encodeURIComponent(detail.chatId)}">{detail.pushName ?? phone(detail.chatId)}</a></dd>
                <dt class="text-warm-muted">Session</dt><dd class="font-mono">{detail.sessionId ?? "—"}</dd>
                <dt class="text-warm-muted">Créé</dt><dd>{dateTime(detail.createdAt)}</dd>
                {#if detail.scheduledAt}<dt class="text-warm-muted">Programmé</dt><dd>{dateTime(detail.scheduledAt)}</dd>{/if}
                {#if detail.sentAt}<dt class="text-warm-muted">Envoyé</dt><dd>{dateTime(detail.sentAt)}</dd>{/if}
                {#if detail.deliveredAt && detail.direction === "outgoing"}<dt class="text-warm-muted">Distribué</dt><dd>{dateTime(detail.deliveredAt)}</dd>{/if}
                {#if detail.readAt}<dt class="text-warm-muted">Lu</dt><dd>{dateTime(detail.readAt)}</dd>{/if}
                {#if detail.attempts}<dt class="text-warm-muted">Tentatives</dt><dd>{detail.attempts}</dd>{/if}
                {#if detail.externalId}<dt class="text-warm-muted">ID WhatsApp</dt><dd class="font-mono break-all">{detail.externalId}</dd>{/if}
            </dl>

            {#if detail.payload && Object.keys(detail.payload).length}
                <details class="text-xs">
                    <summary class="cursor-pointer text-warm-muted">Données techniques</summary>
                    <pre class="mt-2 bg-subtle rounded-lg p-3 overflow-x-auto">{JSON.stringify(detail.payload, null, 2)}</pre>
                </details>
            {/if}

            {#if broadcast && detail.broadcastId}
                <div class="card p-4">
                    <p class="text-xs font-medium mb-2 flex items-center gap-1.5"><Radio class="w-3.5 h-3.5" />Diffusion ({broadcast.total} destinataires)</p>
                    <div class="flex flex-wrap gap-1.5">
                        {#each Object.entries(broadcast.byStatus) as [s, n]}<span class="flex items-center gap-1"><Badge status={s} /><span class="text-xs">{n}</span></span>{/each}
                    </div>
                    {#if (broadcast.byStatus.queued ?? 0) + (broadcast.byStatus.scheduled ?? 0) > 0}
                        <button class="btn-danger btn-sm mt-3" onclick={() => cancelBroadcast(detail!.broadcastId!)}><Ban class="w-3.5 h-3.5" />Annuler les envois restants</button>
                    {/if}
                </div>
            {/if}
        </div>
    {/if}
    {#snippet footer()}
        {#if detail && (detail.status === "scheduled" || detail.status === "queued")}
            <button class="btn-danger w-full" onclick={() => cancel(detail!)}><Ban class="w-4 h-4" />Annuler l'envoi</button>
        {:else if detail?.status === "failed" && detail.direction === "outgoing"}
            <button class="btn-primary w-full" onclick={() => retry(detail!)}><RotateCcw class="w-4 h-4" />Relancer</button>
        {/if}
    {/snippet}
</Drawer>

<Drawer open={!!compose} title={compose === "broadcast" ? "Diffusion" : "Nouveau message"} subtitle={compose === "broadcast" ? "Un message personnalisé pour plusieurs destinataires" : ""} onClose={() => (compose = null)} width="max-w-lg">
    {#if compose}
        <Composer mode={compose} onSent={() => { compose = null; load(); }} />
    {/if}
</Drawer>
