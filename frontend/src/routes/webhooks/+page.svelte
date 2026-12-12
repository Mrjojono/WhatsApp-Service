<script lang="ts">
    /** Webhooks : la logique est dans lib/features/webhooks/webhooks.svelte.ts */
    import { Plus, Webhook as WebhookIcon } from "lucide-svelte";
    import { EmptyState, PageHeader } from "$lib/components/ui";
    import { DeliveryLogDrawer, SecretModal, SignatureHelp, WebhookCard, WebhookForm, WebhooksPage } from "$lib/features/webhooks";

    const ctrl = new WebhooksPage();
    $effect(() => {
        ctrl.load();
    });
</script>

<div class="page">
    <PageHeader title="Webhooks" subtitle="Recevez les événements (messages reçus, statuts, sessions) en temps réel sur votre serveur.">
        {#snippet actions()}
            <button class="btn-primary" onclick={() => ctrl.newDraft()}><Plus class="icon" />Ajouter</button>
        {/snippet}
    </PageHeader>

    {#if ctrl.webhooks && ctrl.webhooks.length === 0}
        <div class="card">
            <EmptyState icon={WebhookIcon} title="Aucun webhook" text="Ajoutez une URL pour recevoir les messages entrants et les changements de statut, signés en HMAC-SHA256.">
                <button class="btn-primary" onclick={() => ctrl.newDraft()}><Plus class="icon" />Ajouter un webhook</button>
            </EmptyState>
        </div>
    {:else}
        <div class="list">
            {#each ctrl.webhooks ?? [] as w (w.id)}<WebhookCard webhook={w} page={ctrl} />{/each}
        </div>
        <SignatureHelp />
    {/if}
</div>

<WebhookForm draft={ctrl.draft} onClose={() => (ctrl.draft = null)} onSave={(d) => ctrl.save(d)} />
<SecretModal shown={ctrl.secretShown} onClose={() => (ctrl.secretShown = null)} />
<DeliveryLogDrawer webhook={ctrl.selected} onClose={() => (ctrl.selected = null)} onRotate={(w) => ctrl.rotate(w)} />

<style lang="postcss" src="./page.css"></style>
