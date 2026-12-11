<script lang="ts">
    /** Section de documentation avec ancre. */
    import type { Snippet } from "svelte";

    let { id, title, main = false, children }: { id: string; title: string; main?: boolean; children: Snippet } = $props();
</script>

<section {id} class="section">
    {#if main}<h1 class="h1">{title}</h1>{:else}<h2 class="h2">{title}</h2>{/if}
    {@render children()}
</section>

<style lang="postcss" src="./DocSection.css"></style>
