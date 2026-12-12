<script lang="ts">
    /** Tenants (admin) : la logique est dans lib/features/tenants/tenants.svelte.ts */
    import { Building2, Plus } from "lucide-svelte";
    import { auth } from "$lib/state";
    import { EmptyState, PageHeader, SecretReveal } from "$lib/components/ui";
    import { TenantForm, TenantsPage, TenantTable } from "$lib/features/tenants";

    const ctrl = new TenantsPage();
    $effect(() => {
        if (auth.isAdmin) ctrl.load();
    });
</script>

<div class="page">
    <PageHeader title="Tenants" subtitle="Chaque tenant est un client isolé : ses sessions, messages, contacts et webhooks lui sont propres.">
        {#snippet actions()}
            <button class="btn-primary" onclick={() => ctrl.newDraft()}><Plus class="icon" />Nouveau tenant</button>
        {/snippet}
    </PageHeader>

    {#if ctrl.newKey}
        <SecretReveal
            secret={ctrl.newKey.secret}
            message="Clé API de « {ctrl.newKey.tenant} » : copiez-la maintenant, elle ne sera plus affichée."
            onDismiss={() => (ctrl.newKey = null)}
            dismissLabel="Fermer"
        />
    {/if}

    <div class="card list">
        {#if ctrl.tenants && ctrl.visible.length === 0}
            <EmptyState icon={Building2} title="Aucun tenant" text="Créez un tenant par client ou par projet." />
        {:else}
            <TenantTable tenants={ctrl.visible} page={ctrl} />
        {/if}
    </div>
</div>

<TenantForm draft={ctrl.draft} onClose={() => (ctrl.draft = null)} onSave={(d) => ctrl.save(d)} />

<style lang="postcss" src="./page.css"></style>
