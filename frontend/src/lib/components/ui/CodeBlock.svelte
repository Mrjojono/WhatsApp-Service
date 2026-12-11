<script lang="ts">
    /** Bloc de code avec bouton de copie. */
    import CopyButton from "./CopyButton.svelte";

    let { code, copy = true }: { code: string; copy?: boolean } = $props();
</script>

<div class="code">
    <pre class="code-block">{code}</pre>
    {#if copy}<div class="copy"><CopyButton value={code} /></div>{/if}
</div>

<style lang="postcss" src="./CodeBlock.css"></style>
