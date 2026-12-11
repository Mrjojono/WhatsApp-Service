<script lang="ts">
    import { X } from "lucide-svelte";
    import type { Snippet } from "svelte";

    let {
        open,
        title,
        onClose,
        size = "max-w-md",
        children,
        footer,
    }: { open: boolean; title: string; onClose: () => void; size?: string; children?: Snippet; footer?: Snippet } = $props();
</script>

<svelte:window onkeydown={(e) => open && e.key === "Escape" && onClose()} />

{#if open}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
        <button class="absolute inset-0 bg-black/40 cursor-default" onclick={onClose} aria-label="Fermer"></button>
        <div class="relative w-full {size} card shadow-2xl animate-fade-up max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-5 py-4 border-b border-warm-border">
                <h3 class="text-sm font-semibold">{title}</h3>
                <button onclick={onClose} class="icon-btn" aria-label="Fermer"><X class="w-4 h-4" /></button>
            </div>
            <div class="px-5 py-4 overflow-y-auto">{@render children?.()}</div>
            {#if footer}<div class="px-5 py-3 border-t border-warm-border flex justify-end gap-2">{@render footer()}</div>{/if}
        </div>
    </div>
{/if}
