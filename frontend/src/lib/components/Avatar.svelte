<script lang="ts">
    import { Users } from "lucide-svelte";
    import { initials } from "$lib/format";

    let { name, group = false, size = "w-9 h-9" }: { name: string | null; group?: boolean; size?: string } = $props();

    // Couleur stable derivee du nom
    const palette = ["bg-moss-light text-forest", "bg-info-soft text-info", "bg-warn-soft text-warn", "bg-danger-soft text-danger", "bg-subtle text-warm-muted"];
    const color = $derived(palette[[...(name ?? "?")].reduce((n, ch) => n + ch.charCodeAt(0), 0) % palette.length]);
</script>

<div class="{size} rounded-full flex items-center justify-center text-xs font-semibold shrink-0 {color}">
    {#if group}<Users class="w-4 h-4" />{:else}{initials(name)}{/if}
</div>
