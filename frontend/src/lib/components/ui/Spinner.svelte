<script lang="ts">
    /** Indicateur de chargement centre, avec texte optionnel. */
    import { Loader2 } from "lucide-svelte";

    let { text = "" }: { text?: string } = $props();
</script>

<div class="spinner">
    <span class="spin"><Loader2 class="icon-lg" /></span>
    {#if text}<p>{text}</p>{/if}
</div>

<style lang="postcss" src="./Spinner.css"></style>
