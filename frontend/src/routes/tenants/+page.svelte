<script lang="ts">
    import { onMount } from "svelte";
    import { listTenants, createTenant } from "$lib/api";
    import { isAdmin, addToast } from "$lib/stores";
    import { goto } from "$app/navigation";
    import Skeleton from "$lib/components/Skeleton.svelte";

    let tenants = $state<any[]>([]);
    let loading = $state(true);
    let name = $state("");
    let creating = $state(false);

    onMount(() => {
        if (!$isAdmin) {
            addToast("Accès admin requis", "error");
            goto("/");
            return;
        }
        refresh();
    });

    async function refresh() {
        loading = true;
        try {
            const res = await listTenants();
            tenants = res.tenants;
        } catch (e: any) {
            addToast(e.message, "error");
        }
        loading = false;
    }

    async function handleCreate() {
        if (!name.trim()) return;
        creating = true;
        try {
            const res = await createTenant(name.trim());
            addToast(`Tenant "${res.tenant.name}" créé`, "success");
            name = "";
            await refresh();
        } catch (e: any) {
            addToast(e.message, "error");
        }
        creating = false;
    }
</script>

<div class="w-full">
    <h2 class="text-lg font-semibold text-warm-text mb-1">Tenants</h2>
    <p class="text-sm text-warm-muted mb-6">Gestion des clients (admin)</p>

    <!-- Create -->
    <div class="bg-white rounded-xl border border-warm-border p-5 mb-6">
        <h3 class="text-sm font-medium text-warm-text mb-3">Nouveau tenant</h3>
        <div class="flex gap-3">
            <input
                type="text"
                bind:value={name}
                placeholder="Nom du tenant"
                class="flex-1 px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
            />
            <button
                onclick={handleCreate}
                disabled={creating || !name.trim()}
                class="px-5 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
                {creating ? "Création..." : "Créer"}
            </button>
        </div>
    </div>

    <!-- List -->
    <div class="bg-white rounded-xl border border-warm-border">
        <div class="px-5 py-3 border-b border-warm-border">
            <span class="text-sm font-medium text-warm-text"
                >Tenants ({tenants.length})</span
            >
        </div>

        {#if loading}
            <div class="divide-y divide-warm-border">
                {#each { length: 3 } as _}
                    <div class="px-5 py-3.5 flex items-center justify-between">
                        <div class="space-y-2">
                            <Skeleton width="120px" height="16px" />
                            <Skeleton width="200px" height="12px" />
                        </div>
                        <Skeleton width="60px" height="24px" rounded="full" />
                    </div>
                {/each}
            </div>
        {:else if tenants.length === 0}
            <div class="p-8 text-center text-sm text-warm-muted">
                Aucun tenant.
            </div>
        {:else}
            <div class="divide-y divide-warm-border">
                {#each tenants as t}
                    <div class="px-5 py-3.5 flex items-center justify-between">
                        <div>
                            <p class="text-sm font-medium text-warm-text">
                                {t.name}
                            </p>
                            <p class="text-xs text-warm-muted mt-0.5">
                                ID: {t.id}
                            </p>
                        </div>
                        <span
                            class="text-xs px-2 py-1 rounded-full font-medium"
                            class:bg-green-100={t.status === "active"}
                            class:text-green-800={t.status === "active"}
                        >
                            {t.status}
                        </span>
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>
