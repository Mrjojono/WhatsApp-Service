<script lang="ts">
    /** Journal d'audit : la logique est dans lib/features/audit/audit.svelte.ts */
    import { ScrollText } from "lucide-svelte";
    import { auth } from "$lib/state";
    import { EmptyState, PageHeader, Pagination, Segmented } from "$lib/components/ui";
    import { AUDIT_FILTERS, AuditPage, AuditTable } from "$lib/features/audit";

    const ctrl = new AuditPage();
    const filters = AUDIT_FILTERS.map((f) => ({ id: f.id as string, label: f.label }));

    $effect(() => {
        void [ctrl.action, ctrl.page, ctrl.adminView];
        ctrl.load();
    });
</script>

<div class="page page-wide">
    <PageHeader title="Journal d'audit" subtitle="Les actions sensibles (clés, sessions, webhooks, tenants) avec leur auteur et leur adresse IP.">
        {#snippet actions()}
            {#if auth.isAdmin}
                <label class="check muted"><input type="checkbox" bind:checked={ctrl.platform} /> Toute la plateforme</label>
            {/if}
        {/snippet}
    </PageHeader>

    <Segmented options={filters} value={ctrl.action} onchange={(a) => ctrl.setAction(a)} />

    <div class="card list">
        {#if ctrl.items && ctrl.items.length === 0}
            <EmptyState icon={ScrollText} title="Aucune action enregistrée" text="Les créations, révocations et suppressions apparaîtront ici." />
        {:else}
            <AuditTable items={ctrl.items ?? []} showTenant={ctrl.adminView} />
            {#if ctrl.meta}
                <Pagination page={ctrl.page} totalPages={ctrl.meta.totalPages} total={ctrl.meta.total} onPageChange={(n) => (ctrl.page = n)} />
            {/if}
        {/if}
    </div>
</div>

<style lang="postcss" src="./page.css"></style>
