<script lang="ts">
    /** Modale de creation / edition de tenant. */
    import { Modal } from "$lib/components/ui";
    import type { TenantDraft } from "./tenants.svelte";

    let { draft, onClose, onSave }: { draft: TenantDraft | null; onClose: () => void; onSave: (d: TenantDraft) => void } = $props();
</script>

<Modal open={!!draft} title={draft?.id ? "Modifier le tenant" : "Nouveau tenant"} {onClose}>
    {#if draft}
        <form
            id="tenant-form"
            class="form"
            onsubmit={(e) => {
                e.preventDefault();
                onSave(draft);
            }}
        >
            <div><label class="label" for="tname">Nom</label><input id="tname" class="input" bind:value={draft.name} required maxlength="100" /></div>
            <div>
                <label class="label" for="tmax">Sessions max</label>
                <input id="tmax" type="number" min="0" max="100" class="input" bind:value={draft.maxSessions} placeholder="Par défaut (configuration du serveur)" />
            </div>
            <label class="check"><input type="checkbox" bind:checked={draft.storeIncomingMedia} /> Stocker les médias reçus (images, documents…)</label>
            {#if !draft.id}
                <label class="check"><input type="checkbox" bind:checked={draft.withKey} /> Générer une clé API</label>
            {/if}
        </form>
    {/if}
    {#snippet footer()}
        <button class="btn-secondary" onclick={onClose}>Annuler</button>
        <button class="btn-primary" type="submit" form="tenant-form" disabled={!draft?.name.trim()}>Enregistrer</button>
    {/snippet}
</Modal>
