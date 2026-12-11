<script lang="ts">
    import { X } from "lucide-svelte";
    import type { Snippet } from "svelte";

    let {
        open,
        title = "",
        subtitle = "",
        onClose,
        width = "max-w-md",
        children,
        footer,
    }: {
        open: boolean;
        title?: string;
        subtitle?: string;
        onClose: () => void;
        width?: string;
        children?: Snippet;
        footer?: Snippet;
    } = $props();
</script>

<svelte:window onkeydown={(e) => open && e.key === "Escape" && onClose()} />

{#if open}
    <div class="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
        <button class="absolute inset-0 bg-black/30 cursor-default" onclick={onClose} aria-label="Fermer"></button>
        <div class="relative w-full {width} bg-surface shadow-2xl flex flex-col animate-slide-in border-l border-warm-border">
            <div class="flex items-start justify-between gap-3 px-5 py-4 border-b border-warm-border">
                <div class="min-w-0">
                    <h3 class="text-sm font-semibold text-warm-text truncate">{title}</h3>
                    {#if subtitle}<p class="text-xs text-warm-muted mt-0.5 truncate">{subtitle}</p>{/if}
                </div>
                <button onclick={onClose} class="icon-btn" aria-label="Fermer"><X class="w-4 h-4" /></button>
            </div>
            <div class="flex-1 overflow-y-auto px-5 py-4">
                {@render children?.()}
            </div>
            {#if footer}
                <div class="px-5 py-3 border-t border-warm-border bg-subtle/40">{@render footer()}</div>
            {/if}
        </div>
    </div>
{/if}
