<script lang="ts">
    /** Fenetre modale centree. `size` : sm | md | lg. */
    import { X } from "lucide-svelte";
    import type { Snippet } from "svelte";

    let {
        open,
        title,
        onClose,
        size = "md",
        children,
        footer,
    }: {
        open: boolean;
        title: string;
        onClose: () => void;
        size?: "sm" | "md" | "lg";
        children?: Snippet;
        footer?: Snippet;
    } = $props();
</script>

<svelte:window onkeydown={(e) => open && e.key === "Escape" && onClose()} />

{#if open}
    <div class="overlay" role="dialog" aria-modal="true" aria-label={title}>
        <button class="backdrop" onclick={onClose} aria-label="Fermer"></button>
        <div class="card dialog" class:sm={size === "sm"} class:lg={size === "lg"}>
            <div class="header">
                <h3 class="title">{title}</h3>
                <button onclick={onClose} class="icon-btn" aria-label="Fermer"><X class="icon" /></button>
            </div>
            <div class="body">{@render children?.()}</div>
            {#if footer}<div class="footer">{@render footer()}</div>{/if}
        </div>
    </div>
{/if}

<style lang="postcss" src="./Modal.css"></style>
