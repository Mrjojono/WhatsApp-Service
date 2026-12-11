<script lang="ts">
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { Building2, LogIn, Pencil, Plus, Trash2 } from "lucide-svelte";
    import { api } from "$lib/api";
    import { auth, confirm, toast, toastError } from "$lib/stores.svelte";
    import { dateTime } from "$lib/format";
    import type { Tenant } from "$lib/types";
    import Badge from "$lib/components/Badge.svelte";
    import CopyButton from "$lib/components/CopyButton.svelte";
    import EmptyState from "$lib/components/EmptyState.svelte";
    import Modal from "$lib/components/Modal.svelte";

    let tenants = $state<Tenant[] | null>(null);
    let form = $state<{ id?: string; name: string; maxSessions: string; storeIncomingMedia: boolean; withKey: boolean } | null>(null);
    let newKey = $state<{ tenant: string; key: string } | null>(null);

    async function load() {
        try {
            tenants = (await api.tenants.list()).tenants;
        } catch (e) {
            toastError(e);
        }
    }
    $effect(() => {
        if (auth.isAdmin) load();
    });

    async function save(e: SubmitEvent) {
        e.preventDefault();
        if (!form) return;
        const maxSessions = form.maxSessions === "" ? null : Number(form.maxSessions);
        try {
            if (form.id) {
                await api.tenants.update(form.id, { name: form.name.trim(), maxSessions, storeIncomingMedia: form.storeIncomingMedia });
                toast("Tenant mis à jour", "success");
            } else {
                const { tenant } = await api.tenants.create({ name: form.name.trim(), maxSessions });
                if (!form.storeIncomingMedia) await api.tenants.update(tenant.id, { storeIncomingMedia: false });
                if (form.withKey) {
                    const res = await api.apiKeys.create("Clé principale", { tenantId: tenant.id });
                    newKey = { tenant: tenant.name, key: res.apiKey };
                } else toast("Tenant créé", "success");
            }
            form = null;
            load();
        } catch (err) {
            toastError(err);
        }
    }

    async function toggleStatus(t: Tenant) {
        if (t.status === "active") {
            const ok = await confirm({
                title: `Suspendre « ${t.name} » ?`,
                message: "Ses clés API seront refusées et ses sessions WhatsApp arrêtées (sans être déliées).",
                confirmLabel: "Suspendre",
                danger: true,
            });
            if (!ok) return;
        }
        await api.tenants.update(t.id, { status: t.status === "active" ? "suspended" : "active" }).then(load).catch(toastError);
    }

    async function remove(t: Tenant) {
        const ok = await confirm({
            title: `Supprimer définitivement « ${t.name} » ?`,
            message: `Sessions, ${t.counts.messages} message(s), contacts, webhooks et clés seront supprimés. Action irréversible.`,
            confirmLabel: "Supprimer",
            danger: true,
        });
        if (!ok) return;
        await api.tenants.remove(t.id).then(() => { toast("Tenant supprimé", "success"); load(); }).catch(toastError);
    }

    async function actAs(t: Tenant) {
        await auth.actAs(t.id);
        toast(`Vous agissez pour : ${t.name}`, "success");
        goto(`${base}/dashboard`);
    }
</script>

<div class="p-4 lg:p-6 max-w-6xl mx-auto space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h1 class="page-title">Tenants</h1>
            <p class="page-sub">Chaque tenant est un client isolé : ses sessions, messages, contacts et webhooks lui sont propres.</p>
        </div>
        <button class="btn-primary" onclick={() => (form = { name: "", maxSessions: "", storeIncomingMedia: true, withKey: true })}><Plus class="w-4 h-4" />Nouveau tenant</button>
    </div>

    {#if newKey}
        <div class="card p-5 border-sage bg-moss-light/40 space-y-3">
            <p class="text-sm font-medium">Clé API de « {newKey.tenant} » : copiez-la maintenant, elle ne sera plus affichée.</p>
            <div class="flex items-center gap-2 bg-surface rounded-lg px-3 py-2 border border-warm-border">
                <code class="text-xs flex-1 break-all">{newKey.key}</code>
                <CopyButton value={newKey.key} label="Copier" />
            </div>
            <button class="text-xs text-warm-muted hover:underline" onclick={() => (newKey = null)}>Fermer</button>
        </div>
    {/if}

    <div class="card overflow-hidden">
        {#if tenants && tenants.filter((t) => !t.isSystem).length === 0}
            <EmptyState icon={Building2} title="Aucun tenant" text="Créez un tenant par client ou par projet." />
        {:else}
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead><tr>
                        <th class="th">Nom</th><th class="th">Statut</th><th class="th text-right">Sessions</th><th class="th text-right">Messages</th>
                        <th class="th text-right hidden md:table-cell">Contacts</th><th class="th text-right hidden md:table-cell">Clés</th>
                        <th class="th hidden lg:table-cell">Créé</th><th class="th w-36"></th>
                    </tr></thead>
                    <tbody>
                        {#each (tenants ?? []).filter((t) => !t.isSystem) as t (t.id)}
                            <tr class={t.status === "suspended" ? "opacity-60" : ""}>
                                <td class="td font-medium">{t.name}</td>
                                <td class="td">
                                    <button onclick={() => toggleStatus(t)} title="Changer le statut">
                                        <Badge label={t.status === "active" ? "Actif" : "Suspendu"} tone={t.status === "active" ? "green" : "red"} />
                                    </button>
                                </td>
                                <td class="td text-right tabular-nums">{t.counts.sessions}{t.maxSessions !== null ? ` / ${t.maxSessions}` : ""}</td>
                                <td class="td text-right tabular-nums">{t.counts.messages}</td>
                                <td class="td text-right tabular-nums hidden md:table-cell">{t.counts.contacts}</td>
                                <td class="td text-right tabular-nums hidden md:table-cell">{t.counts.apiKeys}</td>
                                <td class="td text-xs text-warm-muted hidden lg:table-cell">{dateTime(t.createdAt)}</td>
                                <td class="td text-right whitespace-nowrap">
                                    <button class="icon-btn" onclick={() => actAs(t)} title="Agir en tant que ce tenant" disabled={t.status !== "active"}><LogIn class="w-4 h-4" /></button>
                                    <button class="icon-btn" onclick={() => (form = { id: t.id, name: t.name, maxSessions: t.maxSessions?.toString() ?? "", storeIncomingMedia: t.storeIncomingMedia, withKey: false })} title="Modifier"><Pencil class="w-4 h-4" /></button>
                                    <button class="icon-btn hover:text-danger" onclick={() => remove(t)} title="Supprimer"><Trash2 class="w-4 h-4" /></button>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {/if}
    </div>
</div>

<Modal open={!!form} title={form?.id ? "Modifier le tenant" : "Nouveau tenant"} onClose={() => (form = null)}>
    {#if form}
        <form id="tenant-form" class="space-y-4" onsubmit={save}>
            <div><label class="label" for="tname">Nom</label><input id="tname" class="input" bind:value={form.name} required maxlength="100" /></div>
            <div>
                <label class="label" for="tmax">Sessions max</label>
                <input id="tmax" type="number" min="0" max="100" class="input" bind:value={form.maxSessions} placeholder="Par défaut (configuration du serveur)" />
            </div>
            <label class="flex items-center gap-2 text-sm"><input type="checkbox" bind:checked={form.storeIncomingMedia} /> Stocker les médias reçus (images, documents…)</label>
            {#if !form.id}
                <label class="flex items-center gap-2 text-sm"><input type="checkbox" bind:checked={form.withKey} /> Générer une clé API</label>
            {/if}
        </form>
    {/if}
    {#snippet footer()}
        <button class="btn-secondary" onclick={() => (form = null)}>Annuler</button>
        <button class="btn-primary" type="submit" form="tenant-form" disabled={!form?.name.trim()}>Enregistrer</button>
    {/snippet}
</Modal>
