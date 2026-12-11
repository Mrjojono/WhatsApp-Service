<script lang="ts">
    import { STATUS, type Tone } from "$lib/format";

    let { status, label, tone }: { status?: string; label?: string; tone?: Tone } = $props();

    const info = $derived(status ? STATUS[status] : undefined);
    const t = $derived(tone ?? info?.tone ?? "gray");
    const classes: Record<Tone, string> = {
        green: "bg-moss-light text-forest",
        yellow: "bg-warn-soft text-warn",
        red: "bg-danger-soft text-danger",
        blue: "bg-info-soft text-info",
        purple: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
        gray: "bg-subtle text-warm-muted",
    };
</script>

<span class="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap {classes[t]}">
    {#if t === "yellow" && (status === "starting" || status === "reconnecting" || status === "sending")}
        <span class="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
    {/if}
    {label ?? info?.label ?? status}
</span>
