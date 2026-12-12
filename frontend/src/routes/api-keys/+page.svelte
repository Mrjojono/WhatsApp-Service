<script lang="ts">
    /** Cles API : la logique est dans lib/features/api-keys/api-keys.svelte.ts */
    import { Key, Plus } from "lucide-svelte";
    import { auth } from "$lib/state";
    import { EmptyState, PageHeader, SecretReveal } from "$lib/components/ui";
    import { ApiKeysPage, ApiKeyTable, CreateKeyModal } from "$lib/features/api-keys";

    const ctrl = new ApiKeysPage();

    $effect(() => {
        void ctrl.adminView;
        ctrl.load();
    });
</script>

<div class="page">
    <PageHeader title="Clés API" subtitle="Une clé par application ou intégration : vous pourrez la révoquer sans impacter les autres.">
        {#snippet actions()}
            {#if auth.isAdmin}
                <label class="check muted"><input type="checkbox" bind:checked={ctrl.showAll} /> Tous les tenants</label>
            {/if}
            <button class="btn-primary" onclick={() => (ctrl.createOpen = true)}><Plus class="icon" />Nouvelle clé</button>
        {/snippet}
    </PageHeader>

    {#if ctrl.createdSecret}
        <SecretReveal
            secret={ctrl.createdSecret}
            message="Copiez cette clé maintenant : elle ne sera plus jamais affichée."
            onDismiss={() => (ctrl.createdSecret = null)}
        />
    {/if}

    <div class="card list">
        {#if ctrl.keys && ctrl.keys.length === 0}
            <EmptyState icon={Key} title="Aucune clé" text="Créez une clé pour appeler l'API depuis vos applications." />
        {:else}
            <ApiKeyTable keys={ctrl.keys ?? []} page={ctrl} />
        {/if}
    </div>
</div>

<CreateKeyModal open={ctrl.createOpen} onClose={() => (ctrl.createOpen = false)} onCreate={(input) => ctrl.create(input)} />

<style lang="postcss" src="./page.css"></style>
