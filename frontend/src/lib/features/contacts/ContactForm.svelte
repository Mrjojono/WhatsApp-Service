<script lang="ts">
    /** Modale de creation / edition d'un contact. */
    import { Modal } from "$lib/components/ui";
    import type { ContactDraft } from "./contacts.svelte";

    let { draft, onClose, onSave }: { draft: ContactDraft | null; onClose: () => void; onSave: (d: ContactDraft) => void } = $props();
</script>

<Modal open={!!draft} title={draft?.id ? "Modifier le contact" : "Nouveau contact"} {onClose}>
    {#if draft}
        <form
            id="contact-form"
            class="form"
            onsubmit={(e) => {
                e.preventDefault();
                onSave(draft);
            }}
        >
            <div><label class="label" for="cn">Nom</label><input id="cn" class="input" bind:value={draft.name} required maxlength="100" /></div>
            <div><label class="label" for="cp">Numéro (format international)</label><input id="cp" class="input" bind:value={draft.phone} required placeholder="22890123456" /></div>
            <div><label class="label" for="ct">Tags (séparés par des virgules)</label><input id="ct" class="input" bind:value={draft.tags} placeholder="client, vip" /></div>
            <div><label class="label" for="cnotes">Notes</label><textarea id="cnotes" class="input" rows="2" bind:value={draft.notes}></textarea></div>
        </form>
    {/if}
    {#snippet footer()}
        <button class="btn-secondary" onclick={onClose}>Annuler</button>
        <button class="btn-primary" type="submit" form="contact-form">Enregistrer</button>
    {/snippet}
</Modal>
