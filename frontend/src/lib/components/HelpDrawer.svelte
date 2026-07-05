<script lang="ts">
    import { X, Keyboard, Lightbulb, ListChecks } from "lucide-svelte";

    let {
        open,
        title = "Aide",
        shortcuts = [] as { key: string; label: string }[],
        tips = [] as string[],
        steps = [] as string[],
        onClose,
    }: {
        open: boolean;
        title?: string;
        shortcuts?: { key: string; label: string }[];
        tips?: string[];
        steps?: string[];
        onClose: () => void;
    } = $props();
</script>

{#if open}
    <div
        class="fixed inset-0 flex justify-end"
        style="z-index: 70"
        role="dialog"
        tabindex="-1"
    >
        <div
            class="absolute inset-0 bg-black/20"
            onclick={onClose}
            onkeydown={(e) => e.key === "Escape" && onClose()}
        ></div>
        <div
            class="relative w-full max-w-sm bg-white shadow-xl flex flex-col animate-slide-in"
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
            <div class="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                {#if steps.length > 0}
                    <section>
                        <h4 class="flex items-center gap-1.5 text-xs font-semibold text-warm-text uppercase tracking-wide mb-2">
                            <ListChecks class="w-3.5 h-3.5 text-sage" />
                            Comment faire
                        </h4>
                        <ol class="space-y-2">
                            {#each steps as step, i}
                                <li class="flex gap-2 text-sm text-warm-text">
                                    <span class="w-5 h-5 rounded-full bg-sage/15 text-sage text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                                        {i + 1}
                                    </span>
                                    <span>{step}</span>
                                </li>
                            {/each}
                        </ol>
                    </section>
                {/if}

                {#if tips.length > 0}
                    <section>
                        <h4 class="flex items-center gap-1.5 text-xs font-semibold text-warm-text uppercase tracking-wide mb-2">
                            <Lightbulb class="w-3.5 h-3.5 text-sage" />
                            Conseils
                        </h4>
                        <ul class="space-y-1.5">
                            {#each tips as tip}
                                <li class="flex gap-2 text-sm text-warm-muted">
                                    <span class="text-sage mt-0.5">&bull;</span>
                                    <span>{tip}</span>
                                </li>
                            {/each}
                        </ul>
                    </section>
                {/if}

                {#if shortcuts.length > 0}
                    <section>
                        <h4 class="flex items-center gap-1.5 text-xs font-semibold text-warm-text uppercase tracking-wide mb-2">
                            <Keyboard class="w-3.5 h-3.5 text-sage" />
                            Raccourcis
                        </h4>
                        <div class="space-y-1.5">
                            {#each shortcuts as s}
                                <div class="flex items-center justify-between text-sm">
                                    <span class="text-warm-text">{s.label}</span>
                                    <kbd class="px-2 py-0.5 bg-[#F5F3EE] rounded text-xs font-mono text-warm-muted">{s.key}</kbd>
                                </div>
                            {/each}
                            <div class="flex items-center justify-between text-sm pt-1 border-t border-warm-border">
                                <span class="text-warm-text">Aide</span>
                                <kbd class="px-2 py-0.5 bg-[#F5F3EE] rounded text-xs font-mono text-warm-muted">?</kbd>
                            </div>
                        </div>
                    </section>
                {/if}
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
