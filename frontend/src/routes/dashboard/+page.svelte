<script lang="ts">
    import { onMount } from "svelte";
    import { getStats, getMyStats, listSessions, health } from "$lib/api";
    import { isAdmin, addToast } from "$lib/stores";
    import { Smartphone, MessageSquare, Clock, Building2, HelpCircle } from "lucide-svelte";
    import StatCard from "$lib/components/StatCard.svelte";
    import Skeleton from "$lib/components/Skeleton.svelte";
    import HelpDrawer from "$lib/components/HelpDrawer.svelte";

    let stats = $state({ tenants: 0, messages: 0, activeSessions: 0 });
    let sessionsList = $state<any[]>([]);
    let loading = $state(true);
    let uptime = $state(0);
    let showHelp = $state(false);

    onMount(() => refresh());

    async function refresh() {
        loading = true;
        try {
            const [h, sess] = await Promise.all([health(), listSessions()]);
            uptime = h.uptime;
            sessionsList = sess.sessions;

            if ($isAdmin) {
                const s = await getStats();
                stats = { ...s, tenants: s.tenants };
            } else {
                const s = await getMyStats();
                stats = {
                    tenants: 0,
                    messages: s.messages,
                    activeSessions: s.activeSessions,
                };
            }
        } catch (e: any) {
            addToast(e.message, "error");
        }
        loading = false;
    }

    function formatUptime(seconds: number) {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = Math.floor(seconds % 60);
        return `${h}h ${m}m ${s}s`;
    }
</script>

<div class="w-full">
    <div class="flex items-center justify-between mb-6">
        <div>
            <h2 class="text-lg font-semibold text-warm-text">Dashboard</h2>
            <p class="text-sm text-warm-muted mt-0.5">Aperçu du service WhatsApp</p>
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
        <div class="grid grid-cols-4 gap-4 mb-8">
            {#each { length: 4 } as _}
                <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">
                    <Skeleton width="80px" height="16px" />
                    <Skeleton width="60px" height="32px" />
                    <Skeleton width="50px" height="14px" />
                </div>
            {/each}
        </div>
    {:else}
        <div class="grid gap-4 mb-8 {$isAdmin ? 'grid-cols-4' : 'grid-cols-3'}">
            {#if $isAdmin}
                <StatCard icon={Building2} label="Tenants" value={stats.tenants} sub="enregistrés" />
            {/if}
            <StatCard icon={Smartphone} label="Sessions" value={stats.activeSessions} sub="actives" />
            <StatCard icon={MessageSquare} label="Messages" value={stats.messages} sub="envoyés" />
            <StatCard icon={Clock} label="Uptime" value={formatUptime(uptime)} sub="en ligne" />
        </div>

        {#if sessionsList.length > 0}
            <div class="mt-8">
                <h3 class="text-sm font-medium text-warm-text mb-3">Sessions récentes</h3>
                <div class="space-y-2">
                    {#each sessionsList as s}
                        <div class="bg-white rounded-lg border border-warm-border px-4 py-3 flex items-center justify-between">
                            <div>
                                <p class="text-sm font-medium text-warm-text">{s.sessionId}</p>
                                <p class="text-xs text-warm-muted">Tenant: {s.tenantId || "-"}</p>
                            </div>
                            <span
                                class="text-xs px-2 py-1 rounded-full font-medium"
                                class:bg-green-100={s.status === "connected"}
                                class:text-green-800={s.status === "connected"}
                                class:bg-yellow-100={s.status === "connecting"}
                                class:text-yellow-800={s.status === "connecting"}
                            >
                                {s.status}
                            </span>
                        </div>
                    {/each}
                </div>
            </div>
        {:else}
            <div class="bg-white rounded-xl border border-warm-border p-8 text-center">
                <p class="text-sm text-warm-muted mb-2">Aucune session pour l'instant</p>
                <a href="/sessions" class="text-xs text-forest hover:text-sage font-medium underline underline-offset-2">Créer une session →</a>
            </div>
        {/if}
    {/if}

    <HelpDrawer
        open={showHelp}
        title="Aide - Dashboard"
        steps={[
            "Consultez les statistiques du service en haut (tenants, sessions, messages, uptime)",
            "La section 'Sessions récentes' montre les connexions actives",
            "Utilisez le menu latéral (Ctrl+1 à Ctrl+8) pour naviguer entre les pages",
        ]}
        tips={[
            "Le nombre de sessions actives inclut toutes les connexions WhatsApp en cours",
            "Si vous êtes admin, vous voyez les stats globales. Sinon, vous voyez vos stats personnelles.",
            "Appuyez sur '?' pour voir tous les raccourcis clavier.",
        ]}
        shortcuts={[
            { key: "Ctrl+1", label: "Dashboard" },
            { key: "Ctrl+2", label: "Sessions" },
            { key: "Ctrl+3", label: "Messages" },
            { key: "Ctrl+4", label: "Tenants" },
            { key: "Ctrl+5", label: "Clés API" },
            { key: "Ctrl+7", label: "Contacts" },
            { key: "Ctrl+8", label: "Paramètres" },
        ]}
        onClose={() => (showHelp = false)}
    />
</div>
