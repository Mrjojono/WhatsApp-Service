<script lang="ts">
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
    {#if copied}<Check class="w-3.5 h-3.5 text-forest" />{:else}<Copy class="w-3.5 h-3.5" />{/if}
    {#if label}{copied ? "Copié" : label}{/if}
</button>
