<script lang="ts">
    /** Copie `value` dans le presse-papiers ; affiche une coche pendant 1,5 s. */
    import { Check, Copy } from "lucide-svelte";

    let { value, label = "" }: { value: string; label?: string } = $props();
    let copied = $state(false);

    async function copy() {
        await navigator.clipboard.writeText(value);
        copied = true;
        setTimeout(() => (copied = false), 1500);
    }
</script>

<button type="button" class={label ? "btn-secondary btn-sm" : "icon-btn"} onclick={copy} title="Copier" aria-label="Copier">
    {#if copied}<span class="ok"><Check class="icon-sm" /></span>{:else}<Copy class="icon-sm" />{/if}
    {#if label}{copied ? "Copié" : label}{/if}
</button>

<style lang="postcss" src="./CopyButton.css"></style>
