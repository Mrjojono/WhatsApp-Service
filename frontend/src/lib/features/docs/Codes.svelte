<script lang="ts">
    /** Liste de valeurs affichees en <code> (statuts, evenements...). */
    let { values, separator = ", " }: { values: readonly string[]; separator?: string } = $props();
</script>

{#each values as v, i (v)}<code class="kbd">{v}</code>{i < values.length - 1 ? separator : ""}{/each}
