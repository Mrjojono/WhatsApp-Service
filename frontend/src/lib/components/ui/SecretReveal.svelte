<script lang="ts">
    /** Secret affiche une seule fois (cle API, secret de webhook) avec bouton de copie. */
    import { AlertTriangle } from "lucide-svelte";
    import CopyButton from "./CopyButton.svelte";

    let {
        secret,
        message,
        onDismiss,
        dismissLabel = "J'ai copié la clé",
    }: { secret: string; message: string; onDismiss?: () => void; dismissLabel?: string } = $props();
</script>

<div class="card reveal">
    <p class="message"><span class="warn"><AlertTriangle class="icon" /></span>{message}</p>
    <div class="secret">
        <code class="value">{secret}</code>
        <CopyButton value={secret} label="Copier" />
    </div>
    {#if onDismiss}<button class="dismiss" onclick={onDismiss}>{dismissLabel}</button>{/if}
</div>

<style lang="postcss" src="./SecretReveal.css"></style>
