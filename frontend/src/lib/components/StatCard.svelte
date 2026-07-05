<script lang="ts">
    import type { SvelteComponent } from "svelte";

    let {
        icon,
        label,
        value,
        sub,
        color = "text-moss",
    }: {
        icon: typeof SvelteComponent;
        label: string;
        value: string | number;
        sub?: string;
        color?: string;
    } = $props();
</script>

<div class="bg-white rounded-xl border border-warm-border p-5">
    <div class="flex items-center gap-2 {color} mb-1">
        <svelte:component this={icon} class="w-4 h-4" />
        <span class="text-xs font-medium">{label}</span>
    </div>
    <p class="text-2xl font-bold text-warm-text">{value}</p>
    {#if sub}
        <p class="text-xs text-warm-muted mt-1">{sub}</p>
    {/if}
</div>
