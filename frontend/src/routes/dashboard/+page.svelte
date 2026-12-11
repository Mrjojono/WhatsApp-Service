<script lang="ts">
    /** Vue d'ensemble : la logique est dans lib/features/dashboard/dashboard.svelte.ts */
    import { Send } from "lucide-svelte";
    import { auth } from "$lib/state";
    import { PageHeader, Skeleton } from "$lib/components/ui";
    import BarChart from "$lib/components/charts/BarChart.svelte";
    import { ComposeDrawer } from "$lib/features/messages";
    import { DashboardPage, KpiGrid, OnboardingBanner, PERIODS, RecentActivity, SessionsSummary, WebhookAlert } from "$lib/features/dashboard";

    const ctrl = new DashboardPage();

    $effect(() => {
        void ctrl.days;
        ctrl.load();
    });
    $effect(() => ctrl.watch());
</script>

<div class="page page-wide">
    <PageHeader title="Bonjour 👋" subtitle="Vue d'ensemble de {auth.actingAsTenant || !auth.isAdmin ? auth.tenantName : `l'administration`}">
        {#snippet actions()}
            <select class="input input-sm" bind:value={ctrl.days} aria-label="Période">
                {#each PERIODS as d (d)}<option value={d}>{d} jours</option>{/each}
            </select>
            <button class="btn-primary" onclick={() => (ctrl.composeOpen = true)}><Send class="icon" />Nouveau message</button>
        {/snippet}
    </PageHeader>

    {#if ctrl.needsFirstSession}<OnboardingBanner />{/if}

    {#if !ctrl.stats}
        <div class="skeletons">
            {#each { length: 5 } as _, i (i)}
                <div class="card card-body skeleton-card"><Skeleton width="90px" height="14px" /><Skeleton width="60px" height="28px" /></div>
            {/each}
        </div>
    {:else}
        <KpiGrid page={ctrl} />

        {#if ctrl.stats.kpis.failedWebhookDeliveries24h > 0}
            <WebhookAlert failed={ctrl.stats.kpis.failedWebhookDeliveries24h} />
        {/if}

        <div class="split">
            <div class="card card-body chart">
                <h2 class="section-title chart-title">Messages par jour</h2>
                <BarChart data={ctrl.stats.daily} />
            </div>
            <SessionsSummary sessions={ctrl.sessions} />
        </div>

        <RecentActivity messages={ctrl.recent} />
    {/if}
</div>

<ComposeDrawer
    mode={ctrl.composeOpen ? "single" : null}
    onClose={() => (ctrl.composeOpen = false)}
    onSent={() => {
        ctrl.composeOpen = false;
        ctrl.load();
    }}
/>

<style lang="postcss" src="./page.css"></style>
