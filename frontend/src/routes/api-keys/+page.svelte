<script lang="ts">
    import { onMount } from "svelte";
    import { listApiKeys, createApiKey, listTenants } from "$lib/api";
    import { isAdmin, addToast } from "$lib/stores";
    import { goto } from "$app/navigation";
    import { AlertTriangle, HelpCircle } from "lucide-svelte";
    import Skeleton from "$lib/components/Skeleton.svelte";
    import HelpDrawer from "$lib/components/HelpDrawer.svelte";

    let keys = $state<any[]>([]);
    let tenants = $state<any[]>([]);
    let loading = $state(true);
    let selectedTenant = $state("");
    let label = $state("");
    let creating = $state(false);
    let newKey = $state<string | null>(null);
    let showHelp = $state(false);

    onMount(() => {
        if (!$isAdmin) {
            addToast("Accès admin requis - redirection vers le dashboard", "error");
            goto("/");
            return;
        }
        refresh();
    });

    async function refresh() {
        loading = true;
        try {
            const [k, t] = await Promise.all([listApiKeys(), listTenants()]);
            keys = k.apiKeys;
            tenants = t.tenants;
        } catch (e: any) {
            addToast(e.message, "error");
        }
        loading = false;
    }

    async function handleCreate() {
        if (!selectedTenant) return;
        creating = true;
        newKey = null;
        try {
            const res = await createApiKey(selectedTenant, label.trim() || undefined);
            newKey = res.apiKey;
            addToast("Clé API générée ! Copiez-la maintenant.", "success");
            label = "";
            await refresh();
        } catch (e: any) {
            addToast(e.message, "error");
        }
        creating = false;
    }

    async function copyKey() {
        if (newKey) {
            await navigator.clipboard.writeText(newKey);
            addToast("Clé copiée !", "success");
            newKey = null;
        }
    }
</script>

<div class="w-full">
    <div class="flex items-center justify-between mb-6">
        <div>
            <h2 class="text-lg font-semibold text-warm-text">Clés API</h2>
            <p class="text-sm text-warm-muted mt-0.5">Générer et gérer les clés d'accès (admin)</p>
        </div>
        <button
            onclick={() => (showHelp = true)}
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs text-warm-muted hover:text-warm-text border border-warm-border rounded-lg hover:bg-white transition-colors"
            title="Aide"
        >
            <HelpCircle class="w-3.5 h-3.5" />
        </button>
    </div>

    <!-- Generate -->
    <div class="bg-white rounded-xl border border-warm-border p-5 mb-6">
        <h3 class="text-sm font-medium text-warm-text mb-4">Générer une clé</h3>
        <div class="space-y-3">
            <div>
                <label for="tenant-select" class="block text-xs text-warm-muted mb-1.5">Tenant</label>
                <select
                    id="tenant-select"
                    bind:value={selectedTenant}
                    class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                >
                    <option value="">Sélectionner un tenant...</option>
                    {#each tenants as t}
                        <option value={t.id}>{t.name}</option>
                    {/each}
                </select>
            </div>
            <div>
                <label for="key-label" class="block text-xs text-warm-muted mb-1.5">Label (optionnel)</label>
                <input
                    id="key-label"
                    type="text"
                    bind:value={label}
                    placeholder="ex: luxora-prod"
                    class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                />
            </div>
            <button
                onclick={handleCreate}
                disabled={creating || !selectedTenant}
                class="px-5 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
                {creating ? "Génération..." : "Générer"}
            </button>
        </div>

        {#if newKey}
            <div class="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p class="text-sm font-medium text-yellow-800 mb-2 flex items-center gap-1.5">
                    <AlertTriangle class="w-4 h-4" /> Nouvelle clé générée
                </p>
                <p class="text-xs text-yellow-700 mb-2">
                    Copiez-la maintenant. Elle ne sera plus jamais affichée.
                </p>
                <div class="flex gap-2">
                    <code class="flex-1 px-3 py-2 bg-white border border-yellow-300 rounded text-sm font-mono break-all">
                        {newKey}
                    </code>
                    <button
                        onclick={copyKey}
                        class="px-3 py-1.5 bg-forest text-white text-xs font-medium rounded-lg hover:bg-sage transition-colors shrink-0"
                    >
                        Copier
                    </button>
                </div>
            </div>
        {/if}
    </div>

    <!-- Keys list -->
    <div class="bg-white rounded-xl border border-warm-border">
        <div class="px-5 py-3 border-b border-warm-border">
            <span class="text-sm font-medium text-warm-text">Clés ({keys.length})</span>
        </div>

        {#if loading}
            <div class="divide-y divide-warm-border">
                {#each { length: 3 } as _}
                    <div class="px-5 py-3.5 flex items-center justify-between">
                        <div class="space-y-2">
                            <Skeleton width="120px" height="16px" />
                            <Skeleton width="180px" height="12px" />
                        </div>
                        <Skeleton width="60px" height="24px" rounded="full" />
                    </div>
                {/each}
            </div>
        {:else if keys.length === 0}
            <div class="p-8 text-center text-sm text-warm-muted">
                Aucune clé API. Générez-en une pour un tenant ci-dessus.
            </div>
        {:else}
            <div class="divide-y divide-warm-border">
                {#each keys as k}
                    <div class="px-5 py-3.5 flex items-center justify-between">
                        <div>
                            <p class="text-sm font-medium text-warm-text">{k.label || "Sans label"}</p>
                            <p class="text-xs text-warm-muted mt-0.5">Tenant: {k.tenantName || k.tenantId}</p>
                        </div>
                        <div class="flex items-center gap-3 text-xs text-warm-muted">
                            {#if k.lastUsed}
                                <span>Dernier usage: {new Date(k.lastUsed).toLocaleDateString("fr-FR")}</span>
                            {/if}
                            <span
                                class="px-2 py-1 rounded-full font-medium"
                                class:bg-green-100={k.active}
                                class:text-green-800={k.active}
                                class:bg-red-100={!k.active}
                                class:text-red-800={!k.active}
                            >
                                {k.active ? "Active" : "Inactive"}
                            </span>
                        </div>
                    </div>
                {/each}
            </div>
        {/if}
    </div>

    <HelpDrawer
        open={showHelp}
        title="Aide - Clés API"
        steps={[
            "Sélectionnez un tenant dans la liste déroulante",
            "Ajoutez un label optionnel pour identifier la clé (ex: 'luxora-prod')",
            "Cliquez 'Générer' pour créer la clé API",
            "Copiez la clé immédiatement - elle ne sera plus jamais affichée",
        ]}
        tips={[
            "Chaque clé est associée à un tenant spécifique",
            "Les clés peuvent être actives ou inactives",
            "La date de dernier usage vous permet de suivre l'utilisation des clés",
            "Les clés commencent par 'sk_' - conservez-les en lieu sûr",
        ]}
        shortcuts={[
            { key: "Ctrl+5", label: "Aller aux Clés API" },
        ]}
        onClose={() => (showHelp = false)}
    />
</div>
