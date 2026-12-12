<script lang="ts">
    /** Pile de notifications (state/toast.svelte.ts). */
    import { dismiss, toasts } from "$lib/state";
</script>

<div class="stack" aria-live="polite">
    {#each toasts as t (t.id)}
        <button class="toast" class:success={t.type === "success"} class:error={t.type === "error"} onclick={() => dismiss(t.id)}>
            {t.message}
        </button>
    {/each}
</div>

<style lang="postcss" src="./Toasts.css"></style>
