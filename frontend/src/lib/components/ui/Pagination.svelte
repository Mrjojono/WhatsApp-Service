<script lang="ts">
    /** Pied de tableau : nombre de resultats + navigation entre pages. */
    import { ChevronLeft, ChevronRight } from "lucide-svelte";

    let {
        page,
        totalPages,
        total,
        onPageChange,
    }: { page: number; totalPages: number; total?: number; onPageChange: (p: number) => void } = $props();

    const summary = $derived(total === undefined ? "" : `${total} résultat${total > 1 ? "s" : ""}`);
</script>

{#if totalPages > 1 || total !== undefined}
    <div class="pagination">
        <span>{summary}</span>
        {#if totalPages > 1}
            <div class="pager">
                <button class="icon-btn" onclick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Page précédente">
                    <ChevronLeft class="icon" />
                </button>
                <span>{page} / {totalPages}</span>
                <button class="icon-btn" onclick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Page suivante">
                    <ChevronRight class="icon" />
                </button>
            </div>
        {/if}
    </div>
{/if}

<style lang="postcss" src="./Pagination.css"></style>
