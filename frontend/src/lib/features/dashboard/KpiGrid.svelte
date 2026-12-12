<script lang="ts">
    /** Indicateurs principaux de la periode. */
    import { base } from "$app/paths";
    import { Building2, CheckCheck, Gauge, MessageSquare, Smartphone, Timer } from "lucide-svelte";
    import { StatCard } from "$lib/components/ui";
    import { auth } from "$lib/state";
    import { number } from "$lib/utils/format";
    import type { DashboardPage } from "./dashboard.svelte";

    let { page }: { page: DashboardPage } = $props();

    const k = $derived(page.stats!.kpis);
</script>

<div class="kpis">
    <StatCard icon={Smartphone} label="Sessions" value="{page.connectedCount}/{page.sessions.length}" sub="connectées" href="{base}/sessions" />
    <StatCard icon={MessageSquare} label="Messages" value={number(page.messagesInPeriod)} sub="{k.sent} envoyés · {k.received} reçus" href="{base}/messages" />
    <StatCard
        icon={Gauge}
        label="Taux de réussite"
        value={k.successRate === null ? "—" : `${k.successRate} %`}
        sub="{k.failed} échec(s) sur la période"
        alert={k.failed > 0 && (k.successRate ?? 100) < 90}
        href="{base}/messages?status=failed"
    />
    {#if auth.isAdmin && page.globalStats}
        <StatCard icon={Building2} label="Tenants" value={page.globalStats.tenants ?? 0} sub="{number(page.globalStats.totals.messages)} messages au total" href="{base}/tenants" />
    {:else}
        <StatCard icon={CheckCheck} label="Lus" value={number(k.read)} sub="{k.delivered} distribués" />
    {/if}
    <StatCard icon={Timer} label="Traitement moyen" value={k.avgProcessingMs === null ? "—" : `${k.avgProcessingMs} ms`} sub="de la file à l'envoi" />
</div>

<style lang="postcss" src="./KpiGrid.css"></style>
