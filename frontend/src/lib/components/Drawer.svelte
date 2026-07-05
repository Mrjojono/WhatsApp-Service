<script lang="ts">
    import { X } from "lucide-svelte";

    let {
        open,
        title = "",
        onClose,
        z = 50,
        children,
    }: {
        open: boolean;
        title?: string;
        onClose: () => void;
        z?: number;
        children?: import("svelte").Snippet;
    } = $props();
</script>

{#if open}
    <div
        class="fixed inset-0 flex justify-end"
        style="z-index: {z}"
        role="dialog"
        tabindex="-1"
    >
        <div
            class="absolute inset-0 bg-black/20"
            onclick={onClose}
            onkeydown={(e) => e.key === "Escape" && onClose()}
        ></div>
        <div
            class="relative w-full max-w-md bg-white shadow-xl flex flex-col animate-slide-in"
            onkeydown={() => {}}
        >
            <div class="flex items-center justify-between px-5 py-4 border-b border-warm-border">
                <h3 class="text-sm font-semibold text-warm-text">{title}</h3>
                <button
                    onclick={onClose}
                    class="p-1 rounded-lg hover:bg-[#F5F3EE] transition-colors"
                >
                    <X class="w-4 h-4 text-warm-muted" />
                </button>
            </div>
            <div class="flex-1 overflow-y-auto px-5 py-4">
                {@render children()}
            </div>
        </div>
    </div>
{/if}

<style>
    @keyframes slide-in {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
    }
    .animate-slide-in {
        animation: slide-in 0.2s ease-out;
    }
</style>
