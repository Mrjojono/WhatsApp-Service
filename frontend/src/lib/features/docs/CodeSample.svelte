<script lang="ts">
    /** Exemple de code sur fond sombre, avec copie au survol. */
    import { CopyButton } from "$lib/components/ui";

    let { code }: { code: string } = $props();
</script>

<div class="sample">
    <pre class="dark-code">{code}</pre>
    <div class="copy"><CopyButton value={code} /></div>
</div>

<style lang="postcss" src="./CodeSample.css"></style>
