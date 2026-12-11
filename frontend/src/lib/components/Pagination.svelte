<script lang="ts">
    import { ChevronLeft, ChevronRight } from "lucide-svelte";

    let { page, totalPages, total, onPageChange }: { page: number; totalPages: number; total?: number; onPageChange: (p: number) => void } = $props();
</script>

{#if totalPages > 1 || total !== undefined}
    <div class="px-4 py-3 flex items-center justify-between text-xs text-warm-muted">
        <span>{total !== undefined ? `${total} résultat${total > 1 ? "s" : ""}` : ""}</span>
        {#if totalPages > 1}
            <div class="flex items-center gap-2">
                <button class="icon-btn" onclick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Page précédente">
                    <ChevronLeft class="w-4 h-4" />
                </button>
                <span>{page} / {totalPages}</span>
                <button class="icon-btn" onclick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Page suivante">
                    <ChevronRight class="w-4 h-4" />
                </button>
            </div>
        {/if}
    </div>
{/if}
