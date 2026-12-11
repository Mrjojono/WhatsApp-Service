<script lang="ts">
    /** Consommation : la logique est dans lib/features/usage/usage.svelte.ts */
    import { PageHeader, Segmented, Spinner } from "$lib/components/ui";
    import BarChart from "$lib/components/charts/BarChart.svelte";
    import { USAGE_PERIODS, UsagePage, UsageSummary } from "$lib/features/usage";

    const ctrl = new UsagePage();
    $effect(() => {
        void ctrl.period;
        ctrl.load();
    });
</script>

<div class="page">
    <PageHeader title="Consommation" subtitle="Volume de messages et de médias, et limites de votre espace.">
        {#snippet actions()}
            <Segmented options={USAGE_PERIODS} bind:value={ctrl.period} />
        {/snippet}
    </PageHeader>

    {#if !ctrl.usage}
        <Spinner />
    {:else}
        <UsageSummary usage={ctrl.usage} />
        <div class="card card-body">
            <h2 class="section-title chart-title">Messages par jour</h2>
            <BarChart data={ctrl.daily} />
        </div>
    {/if}
</div>

<style lang="postcss" src="./page.css"></style>
