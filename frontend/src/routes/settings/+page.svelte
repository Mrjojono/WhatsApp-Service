<script lang="ts">
    import { onMount } from "svelte";
    import { addToast, isAdmin } from "$lib/stores";
    import { goto } from "$app/navigation";
    import {
        listWebhooks,
        createWebhook,
        deleteWebhook as deleteWebhookApi,
        testWebhook as testWebhookApi,
        getPreferences,
        updatePreference,
    } from "$lib/api";
    import { Plus, Trash2, RefreshCw, Play, HelpCircle } from "lucide-svelte";
    import Skeleton from "$lib/components/Skeleton.svelte";
    import HelpDrawer from "$lib/components/HelpDrawer.svelte";

    let webhooks = $state<any[]>([]);
    let loading = $state(true);
    let forwardEnabled = $state(true);
    let showForm = $state(false);
    let newUrl = $state("");
    let newSecret = $state("");
    let adding = $state(false);
    let testing = $state<string | null>(null);
    let testResults = $state(new Map<string, string>());
    let showHelp = $state(false);

    onMount(async () => {
        if (!$isAdmin) {
            addToast("Accès admin requis - redirection vers le dashboard", "error");
            goto("/");
            return;
        }
        await load();
    });

    async function load() {
        loading = true;
        try {
            const [whRes, prefRes] = await Promise.all([
                listWebhooks(),
                getPreferences("tenant", "__current__"),
            ]);
            webhooks = whRes.webhooks || [];
            forwardEnabled = prefRes["forward.enabled"] !== false;
        } catch (e: any) {
            addToast(e.message || "Erreur chargement", "error");
        }
        loading = false;
    }

    async function toggleForward() {
        const newVal = !forwardEnabled;
        forwardEnabled = newVal;
        try {
            await updatePreference("tenant", "__current__", "forward.enabled", newVal);
            addToast(newVal ? "Forward activé" : "Forward désactivé", "success");
        } catch (e: any) {
            forwardEnabled = !newVal;
            addToast(e.message || "Erreur", "error");
        }
    }

    async function addWebhook() {
        if (!newUrl.trim()) return;
        adding = true;
        try {
            await createWebhook(newUrl.trim(), newSecret.trim() || undefined);
            addToast("Webhook ajouté", "success");
            newUrl = "";
            newSecret = "";
            showForm = false;
            await load();
        } catch (e: any) {
            addToast(e.message, "error");
        }
        adding = false;
    }

    async function removeWebhook(id: string) {
        try {
            await deleteWebhookApi(id);
            addToast("Webhook supprimé", "info");
            await load();
        } catch (e: any) {
            addToast(e.message, "error");
        }
    }

    async function testWebhook(id: string) {
        testing = id;
        testResults.set(id, "");
        try {
            const data = await testWebhookApi(id);
            testResults.set(id, data.success ? "Succès" : `Échec HTTP ${data.status}`);
        } catch {
            testResults.set(id, "Échec connexion");
        }
        testing = null;
    }
</script>

<div class="w-full">
    <div class="flex items-center justify-between mb-6">
        <div>
            <h2 class="text-lg font-semibold text-warm-text">Paramètres</h2>
            <p class="text-sm text-warm-muted mt-0.5">Configuration du service</p>
        </div>
        <button
            onclick={() => (showHelp = true)}
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs text-warm-muted hover:text-warm-text border border-warm-border rounded-lg hover:bg-white transition-colors"
            title="Aide"
        >
            <HelpCircle class="w-3.5 h-3.5" />
        </button>
    </div>

    {#if loading}
        <div class="space-y-4">
            <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">
                <Skeleton width="160px" height="20px" />
                <Skeleton width="240px" height="14px" />
            </div>
            <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">
                <Skeleton width="120px" height="20px" />
                <Skeleton width="100%" height="60px" />
            </div>
        </div>
    {:else}
        <!-- Forward toggle -->
        <div class="bg-white rounded-xl border border-warm-border p-5 mb-6">
            <div class="flex items-center justify-between">
                <div>
                    <h3 class="text-sm font-medium text-warm-text">Forward des messages entrants</h3>
                    <p class="text-xs text-warm-muted mt-1">
                        Quand un message WhatsApp est reçu, il est forwardé vers les webhooks configurés.
                    </p>
                </div>
                <button
                    title="Activer/désactiver le forward"
                    onclick={toggleForward}
                    class="relative w-11 h-6 rounded-full transition-colors {forwardEnabled ? 'bg-forest' : 'bg-warm-border'}"
                >
                    <span
                        class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform {forwardEnabled ? 'translate-x-5' : ''}"
                    ></span>
                </button>
            </div>
        </div>

        <!-- Webhooks -->
        <div class="bg-white rounded-xl border border-warm-border">
            <div class="px-5 py-3 border-b border-warm-border flex items-center justify-between">
                <span class="text-sm font-medium text-warm-text">Webhooks ({webhooks.length})</span>
                <button
                    onclick={() => (showForm = !showForm)}
                    class="flex items-center gap-1 text-xs text-forest hover:text-sage font-medium transition-colors"
                >
                    <Plus class="w-3.5 h-3.5" />
                    Ajouter
                </button>
            </div>

            {#if showForm}
                <div class="px-5 py-4 border-b border-warm-border bg-[#F5F3EE]">
                    <div class="space-y-3">
                        <div>
                            <label for="webhook-url" class="block text-xs text-warm-muted mb-1">URL du webhook</label>
                            <input
                                id="webhook-url"
                                type="url"
                                bind:value={newUrl}
                                placeholder="https://mon-app.com/webhook/whatsapp"
                                class="w-full px-3 py-2 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                            />
                        </div>
                        <div>
                            <label for="webhook-secret" class="block text-xs text-warm-muted mb-1">Secret HMAC (optionnel, généré si vide)</label>
                            <input
                                id="webhook-secret"
                                type="text"
                                bind:value={newSecret}
                                placeholder="Laissez vide pour génération auto"
                                class="w-full px-3 py-2 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                            />
                        </div>
                        <div class="flex gap-2">
                            <button
                                onclick={addWebhook}
                                disabled={adding || !newUrl.trim()}
                                class="px-4 py-2 bg-forest text-white text-xs font-medium rounded-lg hover:bg-sage disabled:opacity-40 transition-colors"
                            >
                                {adding ? "Ajout..." : "Ajouter"}
                            </button>
                            <button
                                onclick={() => { showForm = false; newUrl = ""; newSecret = ""; }}
                                class="px-4 py-2 text-xs text-warm-muted border border-warm-border rounded-lg hover:bg-white transition-colors"
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            {/if}

            {#if webhooks.length === 0 && !showForm}
                <div class="p-8 text-center text-sm text-warm-muted">
                    Aucun webhook configuré. Cliquez sur "Ajouter" pour en créer un.
                </div>
            {:else}
                <div class="divide-y divide-warm-border">
                    {#each webhooks as wh}
                        <div class="px-5 py-3.5">
                            <div class="flex items-center justify-between mb-1">
                                <div class="min-w-0 flex-1">
                                    <p class="text-sm font-medium text-warm-text truncate">{wh.url}</p>
                                    <p class="text-xs text-warm-muted mt-0.5">Événements: {wh.events.join(", ")}</p>
                                </div>
                                <div class="flex items-center gap-2 shrink-0 ml-3">
                                    <button
                                        onclick={() => testWebhook(wh.id)}
                                        disabled={testing === wh.id}
                                        class="p-1.5 text-warm-muted hover:text-forest rounded-lg hover:bg-[#F5F3EE] transition-colors"
                                        title="Tester"
                                    >
                                        {#if testing === wh.id}
                                            <RefreshCw class="w-4 h-4 animate-spin" />
                                        {:else}
                                            <Play class="w-4 h-4" />
                                        {/if}
                                    </button>
                                    <button
                                        onclick={() => removeWebhook(wh.id)}
                                        class="p-1.5 text-warm-muted hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                                        title="Supprimer"
                                    >
                                        <Trash2 class="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            {#if testResults.has(wh.id)}
                                <p class="text-xs mt-1" class:text-green-600={testResults.get(wh.id) === "Succès"} class:text-warm-muted={testResults.get(wh.id) !== "Succès"}>
                                    {testResults.get(wh.id)}
                                </p>
                            {/if}
                        </div>
                    {/each}
                </div>
            {/if}
        </div>
    {/if}

    <HelpDrawer
        open={showHelp}
        title="Aide - Paramètres"
        steps={[
            "Activez ou désactivez le forward des messages entrants avec le toggle",
            "Ajoutez un webhook en cliquant 'Ajouter' et en renseignant l'URL",
            "Le secret HMAC est optionnel - laissez vide pour génération automatique",
            "Testez un webhook avec le bouton Play pour vérifier qu'il répond",
        ]}
        tips={[
            "Le forward doit être activé pour que les webhooks reçoivent les messages",
            "Les webhooks sont appelés pour chaque message entrant (si forward activé)",
            "Un secret HMAC valide permet de vérifier que les appels viennent bien de ce service",
            "Les résultats de test sont conservés par webhook individuellement",
        ]}
        shortcuts={[
            { key: "Ctrl+8", label: "Aller aux Paramètres" },
        ]}
        onClose={() => (showHelp = false)}
    />
</div>
