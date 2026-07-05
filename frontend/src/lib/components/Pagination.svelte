<script lang="ts">
    let {
        page,
        totalPages,
        onPageChange,
    }: {
        page: number;
        totalPages: number;
        onPageChange: (p: number) => void;
    } = $props();
</script>

{#if totalPages > 1}
    <div class="px-5 py-3 border-t border-warm-border flex items-center justify-center gap-2">
        <button
            onclick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            class="px-3 py-1 text-xs border border-warm-border rounded-lg disabled:opacity-30 hover:bg-[#F5F3EE] transition-colors"
        >
            ←
        </button>
        <span class="text-xs text-warm-muted">{page} / {totalPages}</span>
        <button
            onclick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            class="px-3 py-1 text-xs border border-warm-border rounded-lg disabled:opacity-30 hover:bg-[#F5F3EE] transition-colors"
        >
            →
        </button>
    </div>
{/if}
