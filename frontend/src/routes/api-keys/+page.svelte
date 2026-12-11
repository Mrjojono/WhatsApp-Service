<script lang="ts">
    import { AlertTriangle, Key, Plus, Trash2 } from "lucide-svelte";
    import { api } from "$lib/api";
    import { auth, confirm, toast, toastError } from "$lib/stores.svelte";
    import { dateTime, relative } from "$lib/format";
    import type { ApiKey, Tenant } from "$lib/types";
    import Badge from "$lib/components/Badge.svelte";
    import CopyButton from "$lib/components/CopyButton.svelte";
    import EmptyState from "$lib/components/EmptyState.svelte";
    import Modal from "$lib/components/Modal.svelte";

    let keys = $state<ApiKey[] | null>(null);
    let showAll = $state(false);
    let tenants = $state<Tenant[]>([]);
    let createOpen = $state(false);
    let label = $state("");
    let tenantId = $state("");
    let expiresAt = $state("");
    let created = $state<string | null>(null);

    const adminView = $derived(auth.isAdmin && showAll);

    async function load() {
        try {
            keys = (await api.apiKeys.list(adminView)).apiKeys;
        } catch (e) {
            toastError(e);
        }
    }
    $effect(() => {
        void adminView;
        load();
    });
    $effect(() => {
        if (auth.isAdmin) api.tenants.list().then((r) => (tenants = r.tenants.filter((t) => !t.isSystem))).catch(() => undefined);
    });

    async function create(e: SubmitEvent) {
        e.preventDefault();
        try {
            const res = await api.apiKeys.create(label.trim(), {
                tenantId: auth.isAdmin && tenantId ? tenantId : undefined,
                expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
            });
            created = res.apiKey;
            createOpen = false;
            label = "";
            expiresAt = "";
            load();
        } catch (err) {
            toastError(err);
        }
    }

    async function toggle(k: ApiKey) {
        if (k.active && k.id === auth.me?.apiKeyId) return toast("Impossible de révoquer la clé utilisée par cette session", "error");
        await api.apiKeys.update(k.id, { active: !k.active }, adminView).then(load).catch(toastError);
    }

    async function remove(k: ApiKey) {
        const ok = await confirm({ title: `Supprimer la clé « ${k.label} » ?`, message: "Les applications qui l'utilisent n'auront plus accès.", danger: true, confirmLabel: "Supprimer" });
        if (!ok) return;
        await api.apiKeys.remove(k.id, adminView).then(() => { toast("Clé supprimée", "success"); load(); }).catch(toastError);
    }
</script>

<div class="p-4 lg:p-6 max-w-6xl mx-auto space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h1 class="page-title">Clés API</h1>
            <p class="page-sub">Une clé par application ou intégration : vous pourrez la révoquer sans impacter les autres.</p>
        </div>
        <div class="flex items-center gap-3">
            {#if auth.isAdmin}
                <label class="flex items-center gap-2 text-xs text-warm-muted"><input type="checkbox" bind:checked={showAll} /> Tous les tenants</label>
            {/if}
            <button class="btn-primary" onclick={() => (createOpen = true)}><Plus class="w-4 h-4" />Nouvelle clé</button>
        </div>
    </div>

    {#if created}
        <div class="card p-5 border-sage bg-moss-light/40 space-y-3">
            <p class="text-sm font-medium flex items-center gap-2"><AlertTriangle class="w-4 h-4 text-warn" />Copiez cette clé maintenant : elle ne sera plus jamais affichée.</p>
            <div class="flex items-center gap-2 bg-surface rounded-lg px-3 py-2 border border-warm-border">
                <code class="text-xs flex-1 break-all">{created}</code>
                <CopyButton value={created} label="Copier" />
            </div>
            <button class="text-xs text-warm-muted hover:underline" onclick={() => (created = null)}>J'ai copié la clé</button>
        </div>
    {/if}

    <div class="card overflow-hidden">
        {#if keys && keys.length === 0}
            <EmptyState icon={Key} title="Aucune clé" text="Créez une clé pour appeler l'API depuis vos applications." />
        {:else}
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead><tr>
                        <th class="th">Libellé</th><th class="th">Clé</th>
                        {#if adminView}<th class="th">Tenant</th>{/if}
                        <th class="th">Statut</th><th class="th">Dernière utilisation</th><th class="th hidden md:table-cell">Expire</th><th class="th w-28"></th>
                    </tr></thead>
                    <tbody>
                        {#each keys ?? [] as k (k.id)}
                            <tr>
                                <td class="td font-medium">{k.label}{#if k.id === auth.me?.apiKeyId}<span class="ml-2 text-[10px] text-forest">(cette session)</span>{/if}</td>
                                <td class="td font-mono text-xs text-warm-muted">{k.keyPrefix ? `${k.keyPrefix}…` : "ancienne clé"}</td>
                                {#if adminView}<td class="td text-xs">{k.tenantName}</td>{/if}
                                <td class="td">
                                    {#if k.expired}<Badge label="Expirée" tone="gray" />
                                    {:else if k.active}<Badge label="Active" tone="green" />
                                    {:else}<Badge label="Révoquée" tone="red" />{/if}
                                </td>
                                <td class="td text-xs text-warm-muted" title={dateTime(k.lastUsed)}>{k.lastUsed ? relative(k.lastUsed) : "jamais"}</td>
                                <td class="td text-xs text-warm-muted hidden md:table-cell">{k.expiresAt ? dateTime(k.expiresAt) : "—"}</td>
                                <td class="td text-right whitespace-nowrap">
                                    <button class="btn-ghost btn-sm" onclick={() => toggle(k)}>{k.active ? "Révoquer" : "Réactiver"}</button>
                                    <button class="icon-btn hover:text-danger" onclick={() => remove(k)} aria-label="Supprimer"><Trash2 class="w-4 h-4" /></button>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {/if}
    </div>
</div>

<Modal open={createOpen} title="Nouvelle clé API" onClose={() => (createOpen = false)}>
    <form id="key-form" class="space-y-4" onsubmit={create}>
        <div><label class="label" for="klabel">Libellé</label><input id="klabel" class="input" bind:value={label} required maxlength="100" placeholder="Ex : Site e-commerce, CRM…" /></div>
        {#if auth.isAdmin}
            <div>
                <label class="label" for="ktenant">Tenant</label>
                <select id="ktenant" class="input" bind:value={tenantId}>
                    <option value="">{auth.me?.tenant.name === "__admin__" ? "Administration" : auth.me?.tenant.name} (actuel)</option>
                    {#each tenants as t}<option value={t.id}>{t.name}</option>{/each}
                </select>
            </div>
        {/if}
        <div><label class="label" for="kexp">Expiration (optionnelle)</label><input id="kexp" type="date" class="input" bind:value={expiresAt} /></div>
    </form>
    {#snippet footer()}
        <button class="btn-secondary" onclick={() => (createOpen = false)}>Annuler</button>
        <button class="btn-primary" type="submit" form="key-form" disabled={!label.trim()}>Créer</button>
    {/snippet}
</Modal>
