<script lang="ts">
    /** Boite de confirmation globale, pilotee par `confirm()` (state/confirm.svelte.ts). */
    import { confirmDialog } from "$lib/state";
    import Modal from "./Modal.svelte";

    const request = $derived(confirmDialog.current);
</script>

<Modal open={!!request} title={request?.title ?? ""} onClose={() => confirmDialog.answer(false)} size="sm">
    {#if request?.message}<p class="message">{request.message}</p>{/if}
    {#snippet footer()}
        <button class="btn-secondary" onclick={() => confirmDialog.answer(false)}>Annuler</button>
        <button class={request?.danger ? "btn-danger-solid" : "btn-primary"} onclick={() => confirmDialog.answer(true)}>
            {request?.confirmLabel ?? "Confirmer"}
        </button>
    {/snippet}
</Modal>

<style lang="postcss" src="./ConfirmDialog.css"></style>
