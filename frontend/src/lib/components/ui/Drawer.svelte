<script lang="ts">
    /** Panneau lateral (detail, formulaire long). Fermeture : Echap, clic hors panneau, bouton. */
    import { X } from "lucide-svelte";
    import type { Snippet } from "svelte";

    let {
        open,
        title = "",
        subtitle = "",
        onClose,
        wide = false,
        children,
        footer,
    }: {
        open: boolean;
        title?: string;
        subtitle?: string;
        onClose: () => void;
        wide?: boolean;
        children?: Snippet;
        footer?: Snippet;
    } = $props();
</script>

<svelte:window onkeydown={(e) => open && e.key === "Escape" && onClose()} />

{#if open}
    <div class="overlay" role="dialog" aria-modal="true" aria-label={title}>
        <button class="backdrop" onclick={onClose} aria-label="Fermer"></button>
        <div class="panel" class:wide>
            <div class="header">
                <div class="titles">
                    <h3 class="title">{title}</h3>
                    {#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
                </div>
                <button onclick={onClose} class="icon-btn" aria-label="Fermer"><X class="icon" /></button>
            </div>
            <div class="body">{@render children?.()}</div>
            {#if footer}<div class="footer">{@render footer()}</div>{/if}
        </div>
    </div>
{/if}

<style lang="postcss" src="./Drawer.css"></style>
