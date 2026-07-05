<script lang="ts">
    import { onMount } from "svelte";
    import { getStats, getMyStats, listSessions, health } from "$lib/api";
    import { isAdmin, addToast } from "$lib/stores";
    import { Smartphone, MessageSquare, Clock, Building2 } from "lucide-svelte";
    import Skeleton from "$lib/components/Skeleton.svelte";

    let stats = $state({ tenants: 0, messages: 0, activeSessions: 0 });
    let sessionsList = $state<any[]>([]);
    let loading = $state(true);
    let uptime = $state(0);

    onMount(() => refresh());

    async function refresh() {
        loading = true;
        try {
            const [h, sess] = await Promise.all([
                health(),
                listSessions(),
            ]);
            uptime = h.uptime;
            sessionsList = sess.sessions;

            if ($isAdmin) {
                const s = await getStats();
                stats = { ...s, tenants: s.tenants };
            } else {
                const s = await getMyStats();
                stats = { tenants: 0, messages: s.messages, activeSessions: s.activeSessions };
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

<div class="max-w-4xl">
    <h2 class="text-lg font-semibold text-warm-text mb-1">Dashboard</h2>
    <p class="text-sm text-warm-muted mb-6">Aperçu du service WhatsApp</p>

    {#if loading}
        <div class="grid grid-cols-3 gap-4 mb-8">
            <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">
                <Skeleton width="80px" height="16px" />
                <Skeleton width="60px" height="32px" />
                <Skeleton width="50px" height="14px" />
            </div>
            <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">
                <Skeleton width="80px" height="16px" />
                <Skeleton width="60px" height="32px" />
                <Skeleton width="50px" height="14px" />
            </div>
            <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">
                <Skeleton width="80px" height="16px" />
                <Skeleton width="60px" height="32px" />
                <Skeleton width="50px" height="14px" />
            </div>
        </div>
    {:else}
        <div class="grid grid-cols-{$isAdmin ? 4 : 3} gap-4 mb-8">
            {#if $isAdmin}
                <div class="bg-white rounded-xl border border-warm-border p-5">
                    <div class="flex items-center gap-2 text-moss mb-1">
                        <Building2 class="w-4 h-4" />
                        <span class="text-xs font-medium">Tenants</span>
                    </div>
                    <p class="text-2xl font-bold text-warm-text">
                        {stats.tenants}
                    </p>
                    <p class="text-xs text-warm-muted mt-1">enregistrés</p>
                </div>
            {/if}
            <div class="bg-white rounded-xl border border-warm-border p-5">
                <div class="flex items-center gap-2 text-moss mb-1">
                    <Smartphone class="w-4 h-4" />
                    <span class="text-xs font-medium">Sessions</span>
                </div>
                <p class="text-2xl font-bold text-warm-text">
                    {stats.activeSessions}
                </p>
                <p class="text-xs text-warm-muted mt-1">actives</p>
            </div>

            <div class="bg-white rounded-xl border border-warm-border p-5">
                <div class="flex items-center gap-2 text-moss mb-1">
                    <MessageSquare class="w-4 h-4" />
                    <span class="text-xs font-medium">Messages</span>
                </div>
                <p class="text-2xl font-bold text-warm-text">
                    {stats.messages}
                </p>
                <p class="text-xs text-warm-muted mt-1">envoyés</p>
            </div>

            <div class="bg-white rounded-xl border border-warm-border p-5">
                <div class="flex items-center gap-2 text-moss mb-1">
                    <Clock class="w-4 h-4" />
                    <span class="text-xs font-medium">Uptime</span>
                </div>
                <p class="text-2xl font-bold text-warm-text">
                    {formatUptime(uptime)}
                </p>
                <p class="text-xs text-warm-muted mt-1">en ligne</p>
            </div>
        </div>

        {#if sessionsList.length > 0}
            <div class="mt-8">
                <h3 class="text-sm font-medium text-warm-text mb-3">
                    Sessions récentes
                </h3>
                <div class="space-y-2">
                    {#each sessionsList as s}
                        <div
                            class="bg-white rounded-lg border border-warm-border px-4 py-3 flex items-center justify-between"
                        >
                            <div>
                                <p class="text-sm font-medium text-warm-text">
                                    {s.sessionId}
                                </p>
                                <p class="text-xs text-warm-muted">
                                    Tenant: {s.tenantId || "-"}
                                </p>
                            </div>
                            <span
                                class="text-xs px-2 py-1 rounded-full font-medium"
                                class:bg-green-100={s.status === "connected"}
                                class:text-green-800={s.status === "connected"}
                                class:bg-yellow-100={s.status === "connecting"}
                                class:text-yellow-800={s.status ===
                                    "connecting"}
                            >
                                {s.status}
                            </span>
                        </div>
                    {/each}
                </div>
            </div>
        {/if}
    {/if}
</div>
