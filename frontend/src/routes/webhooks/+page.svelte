<script lang="ts">
    import { FlaskConical, KeyRound, Pencil, Plus, RefreshCw, RotateCcw, Trash2, Webhook as WebhookIcon } from "lucide-svelte";
    import { api } from "$lib/api";
    import { confirm, toast, toastError } from "$lib/stores.svelte";
    import { dateTime, relative, WEBHOOK_EVENTS } from "$lib/format";
    import type { Webhook, WebhookDelivery } from "$lib/types";
    import Badge from "$lib/components/Badge.svelte";
    import CopyButton from "$lib/components/CopyButton.svelte";
    import Drawer from "$lib/components/Drawer.svelte";
    import EmptyState from "$lib/components/EmptyState.svelte";
    import Modal from "$lib/components/Modal.svelte";

    let webhooks = $state<Webhook[] | null>(null);
    let form = $state<{ id?: string; url: string; description: string; events: string[] } | null>(null);
    let secretShown = $state<{ url: string; secret: string } | null>(null);
    let selected = $state<Webhook | null>(null);
    let deliveries = $state<WebhookDelivery[]>([]);
    let deliveryFilter = $state("");
    let openDelivery = $state<string | null>(null);
    let testing = $state<string | null>(null);

    async function load() {
        try {
            webhooks = (await api.webhooks.list()).webhooks;
        } catch (e) {
            toastError(e);
        }
    }
    $effect(() => {
        load();
    });

    async function loadDeliveries() {
        if (!selected) return;
        deliveries = (await api.webhooks.deliveries(selected.id, deliveryFilter || undefined).catch(() => ({ deliveries: [] }))).deliveries;
    }
    $effect(() => {
        void deliveryFilter;
        if (selected) loadDeliveries();
    });

    async function save(e: SubmitEvent) {
        e.preventDefault();
        if (!form) return;
        try {
            if (form.id) {
                await api.webhooks.update(form.id, { url: form.url, description: form.description || null, events: form.events });
                toast("Webhook mis à jour", "success");
            } else {
                const { webhook } = await api.webhooks.create({ url: form.url, description: form.description || undefined, events: form.events });
                secretShown = { url: webhook.url, secret: webhook.secret! };
            }
            form = null;
            load();
        } catch (err) {
            toastError(err);
        }
    }

    async function toggle(w: Webhook) {
        await api.webhooks.update(w.id, { active: !w.active }).then(load).catch(toastError);
    }

    async function test(w: Webhook) {
        testing = w.id;
        try {
            const r = await api.webhooks.test(w.id);
            if (r.success) toast(`Test réussi : HTTP ${r.status} en ${r.durationMs} ms`, "success");
            else toast(`Échec du test : ${r.error ?? `HTTP ${r.status}`}`, "error");
            load();
        } catch (e) {
            toastError(e);
        }
        testing = null;
    }

    async function rotate(w: Webhook) {
        const ok = await confirm({
            title: "Régénérer le secret ?",
            message: "L'ancien secret cessera immédiatement de fonctionner : mettez à jour la vérification de signature côté serveur.",
            confirmLabel: "Régénérer",
            danger: true,
        });
        if (!ok) return;
        const { webhook } = await api.webhooks.rotate(w.id);
        secretShown = { url: webhook.url, secret: webhook.secret! };
    }

    async function showSecret(w: Webhook) {
        const { webhook } = await api.webhooks.get(w.id);
        secretShown = { url: webhook.url, secret: webhook.secret! };
    }

    async function remove(w: Webhook) {
        if (!(await confirm({ title: "Supprimer ce webhook ?", message: w.url, danger: true, confirmLabel: "Supprimer" }))) return;
        await api.webhooks.remove(w.id).then(() => { toast("Webhook supprimé", "success"); load(); }).catch(toastError);
    }

    async function redeliver(d: WebhookDelivery) {
        await api.webhooks.redeliver(d.id).then(() => { toast("Renvoi programmé", "success"); setTimeout(loadDeliveries, 1500); }).catch(toastError);
    }

    const eventLabel = (id: string) => WEBHOOK_EVENTS.find((e) => e.id === id)?.label ?? id;
</script>

<div class="p-4 lg:p-6 max-w-6xl mx-auto space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h1 class="page-title">Webhooks</h1>
            <p class="page-sub">Recevez les événements (messages reçus, statuts, sessions) en temps réel sur votre serveur.</p>
        </div>
        <button class="btn-primary" onclick={() => (form = { url: "", description: "", events: ["message.received"] })}><Plus class="w-4 h-4" />Ajouter</button>
    </div>

    {#if webhooks && webhooks.length === 0}
        <div class="card">
            <EmptyState icon={WebhookIcon} title="Aucun webhook" text="Ajoutez une URL pour recevoir les messages entrants et les changements de statut, signés en HMAC-SHA256.">
                <button class="btn-primary" onclick={() => (form = { url: "", description: "", events: ["message.received"] })}><Plus class="w-4 h-4" />Ajouter un webhook</button>
            </EmptyState>
        </div>
    {:else}
        <div class="space-y-3">
            {#each webhooks ?? [] as w (w.id)}
                <div class="card p-4 flex flex-wrap items-center gap-4">
                    <label class="relative inline-flex items-center cursor-pointer shrink-0" title={w.active ? "Actif" : "Inactif"}>
                        <input type="checkbox" class="sr-only peer" checked={w.active} onchange={() => toggle(w)} />
                        <span class="w-9 h-5 rounded-full bg-warm-border peer-checked:bg-forest transition-colors"></span>
                        <span class="absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4"></span>
                    </label>
                    <button class="min-w-0 flex-1 text-left" onclick={() => { selected = w; deliveryFilter = ""; }}>
                        <p class="text-sm font-medium font-mono truncate {w.active ? '' : 'text-warm-muted'}">{w.url}</p>
                        <p class="text-xs text-warm-muted truncate">{w.description ? `${w.description} · ` : ""}{w.events.map(eventLabel).join(", ")}</p>
                    </button>
                    {#if w.last24h}
                        <div class="flex gap-3 text-xs" title="Livraisons sur 24 h">
                            <span class="text-forest">{w.last24h.success} ✓</span>
                            {#if w.last24h.failed}<span class="text-danger">{w.last24h.failed} ✗</span>{/if}
                            {#if w.last24h.pending}<span class="text-warn">{w.last24h.pending} …</span>{/if}
                        </div>
                    {/if}
                    <div class="flex gap-1">
                        <button class="btn-secondary btn-sm" onclick={() => test(w)} disabled={testing === w.id}><FlaskConical class="w-3.5 h-3.5" />{testing === w.id ? "…" : "Tester"}</button>
                        <button class="icon-btn" onclick={() => showSecret(w)} title="Voir le secret"><KeyRound class="w-4 h-4" /></button>
                        <button class="icon-btn" onclick={() => (form = { id: w.id, url: w.url, description: w.description ?? "", events: [...w.events] })} title="Modifier"><Pencil class="w-4 h-4" /></button>
                        <button class="icon-btn hover:text-danger" onclick={() => remove(w)} title="Supprimer"><Trash2 class="w-4 h-4" /></button>
                    </div>
                </div>
            {/each}
        </div>

        <div class="card p-5 text-sm space-y-2">
            <p class="font-medium">Vérifier la signature</p>
            <p class="text-warm-muted text-xs">Chaque requête contient <code class="kbd">X-Webhook-Signature: sha256=…</code> (HMAC-SHA256 du corps brut avec le secret), <code class="kbd">X-Webhook-Event</code> et <code class="kbd">X-Webhook-Id</code> (identifiant unique, utile pour ignorer les doublons). Les échecs sont réessayés avec un délai croissant.</p>
            <pre class="bg-subtle rounded-lg p-3 text-xs overflow-x-auto">{`const expected = "sha256=" + crypto.createHmac("sha256", SECRET).update(rawBody).digest("hex")
if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(req.headers["x-webhook-signature"]))) return res.sendStatus(401)`}</pre>
        </div>
    {/if}
</div>

<Modal open={!!form} title={form?.id ? "Modifier le webhook" : "Nouveau webhook"} onClose={() => (form = null)}>
    {#if form}
        <form id="wh-form" class="space-y-4" onsubmit={save}>
            <div><label class="label" for="wurl">URL (HTTPS recommandé)</label><input id="wurl" class="input font-mono text-xs" type="url" required bind:value={form.url} placeholder="https://mon-serveur.com/whatsapp" /></div>
            <div><label class="label" for="wdesc">Description</label><input id="wdesc" class="input" bind:value={form.description} placeholder="CRM, bot…" maxlength="200" /></div>
            <fieldset>
                <legend class="label">Événements</legend>
                <div class="space-y-1.5">
                    {#each WEBHOOK_EVENTS as ev}
                        <label class="flex items-center gap-2 text-sm">
                            <input type="checkbox" value={ev.id} bind:group={form.events} />
                            {ev.label} <code class="text-[11px] text-warm-muted">{ev.id}</code>
                        </label>
                    {/each}
                </div>
            </fieldset>
        </form>
    {/if}
    {#snippet footer()}
        <button class="btn-secondary" onclick={() => (form = null)}>Annuler</button>
        <button class="btn-primary" type="submit" form="wh-form" disabled={!form?.events.length}>Enregistrer</button>
    {/snippet}
</Modal>

<Modal open={!!secretShown} title="Secret de signature" onClose={() => (secretShown = null)}>
    {#if secretShown}
        <p class="text-sm text-warm-muted mb-3">Utilisez ce secret pour vérifier que les requêtes vers <span class="font-mono text-xs">{secretShown.url}</span> viennent bien du service.</p>
        <div class="flex items-center gap-2 bg-subtle rounded-lg px-3 py-2">
            <code class="text-xs flex-1 break-all">{secretShown.secret}</code>
            <CopyButton value={secretShown.secret} />
        </div>
    {/if}
</Modal>

<Drawer open={!!selected} title="Livraisons" subtitle={selected?.url} onClose={() => (selected = null)} width="max-w-xl">
    <div class="flex items-center gap-2 mb-4">
        <select class="input w-auto text-xs" bind:value={deliveryFilter}>
            <option value="">Toutes</option><option value="success">Réussies</option><option value="failed">Échouées</option><option value="pending">En attente</option>
        </select>
        <button class="icon-btn" onclick={loadDeliveries} aria-label="Rafraîchir"><RefreshCw class="w-4 h-4" /></button>
    </div>
    {#if deliveries.length === 0}
        <p class="text-sm text-warm-muted text-center py-10">Aucune livraison</p>
    {:else}
        <ul class="space-y-2">
            {#each deliveries as d (d.id)}
                <li class="card">
                    <button class="w-full flex items-center gap-3 px-3 py-2.5 text-left" onclick={() => (openDelivery = openDelivery === d.id ? null : d.id)}>
                        <Badge status={d.status === "success" ? "delivered" : d.status === "failed" ? "failed" : "queued"} label={d.status === "success" ? "OK" : d.status === "failed" ? "Échec" : "En attente"} />
                        <span class="text-xs font-mono flex-1 truncate">{d.event}</span>
                        <span class="text-xs text-warm-muted">{d.responseCode ?? "—"}</span>
                        <span class="text-xs text-warm-muted w-20 text-right" title={dateTime(d.createdAt)}>{relative(d.createdAt)}</span>
                    </button>
                    {#if openDelivery === d.id}
                        <div class="px-3 pb-3 space-y-2 text-xs border-t border-warm-border pt-2">
                            <p class="text-warm-muted">{d.attempts} tentative(s){d.durationMs !== null ? ` · ${d.durationMs} ms` : ""}</p>
                            {#if d.lastError}<p class="text-danger">{d.lastError}</p>{/if}
                            <pre class="bg-subtle rounded-lg p-2 overflow-x-auto max-h-60">{JSON.stringify(d.payload, null, 2)}</pre>
                            <button class="btn-secondary btn-sm" onclick={() => redeliver(d)}><RotateCcw class="w-3.5 h-3.5" />Renvoyer</button>
                        </div>
                    {/if}
                </li>
            {/each}
        </ul>
    {/if}
    {#snippet footer()}
        {#if selected}
            <button class="btn-ghost btn-sm" onclick={() => rotate(selected!)}><KeyRound class="w-3.5 h-3.5" />Régénérer le secret</button>
        {/if}
    {/snippet}
</Drawer>
