<script lang="ts">
    let {
        icon: Icon,
        label,
        value,
        sub = "",
        href,
        tone = "default",
    }: { icon: any; label: string; value: string | number; sub?: string; href?: string; tone?: "default" | "danger" } = $props();
</script>

<svelte:element
    this={href ? "a" : "div"}
    {href}
    class="card p-5 block {href ? 'hover:border-sage/60 transition-colors' : ''}"
>
    <div class="flex items-center gap-2 text-warm-muted mb-3">
        <Icon class="w-4 h-4" />
        <span class="text-xs font-medium uppercase tracking-wide">{label}</span>
    </div>
    <p class="text-2xl font-semibold {tone === 'danger' && Number(value) > 0 ? 'text-danger' : 'text-warm-text'}">{value}</p>
    {#if sub}<p class="text-xs text-warm-muted mt-1">{sub}</p>{/if}
</svelte:element>
