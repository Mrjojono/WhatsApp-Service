<script lang="ts">
    import { confirmDialog } from "$lib/stores.svelte";
    import Modal from "./Modal.svelte";

    const c = $derived(confirmDialog.current);
</script>

<Modal open={!!c} title={c?.title ?? ""} onClose={() => confirmDialog.answer(false)} size="max-w-sm">
    {#if c?.message}<p class="text-sm text-warm-muted leading-relaxed">{c.message}</p>{/if}
    {#snippet footer()}
        <button class="btn-secondary" onclick={() => confirmDialog.answer(false)}>Annuler</button>
        <button
            class={c?.danger ? "btn bg-danger text-white hover:opacity-90" : "btn-primary"}
            onclick={() => confirmDialog.answer(true)}
        >
            {c?.confirmLabel ?? "Confirmer"}
        </button>
    {/snippet}
</Modal>
