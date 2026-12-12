<script lang="ts">
    /** Etat vide d'une liste : icone, titre, texte et action optionnelle. */
    import type { Snippet } from "svelte";

    let { icon: Icon, title, text = "", children }: { icon: any; title: string; text?: string; children?: Snippet } = $props();
</script>

<div class="empty">
    <div class="bubble"><Icon class="icon-lg" /></div>
    <p class="title">{title}</p>
    {#if text}<p class="text">{text}</p>{/if}
    {#if children}<div class="action">{@render children()}</div>{/if}
</div>

<style lang="postcss" src="./EmptyState.css"></style>
