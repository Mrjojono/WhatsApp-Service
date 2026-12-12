<script lang="ts">
    /** Affiche le secret de signature d'un webhook. */
    import { CopyButton, Modal } from "$lib/components/ui";

    let { shown, onClose }: { shown: { url: string; secret: string } | null; onClose: () => void } = $props();
</script>

<Modal open={!!shown} title="Secret de signature" {onClose}>
    {#if shown}
        <p class="intro">Utilisez ce secret pour vérifier que les requêtes vers <span class="mono">{shown.url}</span> viennent bien du service.</p>
        <div class="secret">
            <code class="value">{shown.secret}</code>
            <CopyButton value={shown.secret} />
        </div>
    {/if}
</Modal>

<style lang="postcss" src="./SecretModal.css"></style>
