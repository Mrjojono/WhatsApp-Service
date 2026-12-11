<script lang="ts">
    /** Titre de page + sous-titre + zone d'actions a droite. */
    import type { Snippet } from "svelte";

    let { title, subtitle = "", actions }: { title: string; subtitle?: string; actions?: Snippet } = $props();
</script>

<div class="page-header">
    <div>
        <h1 class="title">{title}</h1>
        {#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
    </div>
    {#if actions}<div class="actions-zone">{@render actions()}</div>{/if}
</div>

<style lang="postcss" src="./PageHeader.css"></style>
