<script lang="ts">
    /**
     * Barres empilees par jour (envoyes / recus). Palette validee (outil dataviz) pour
     * le theme clair et sombre ; separation 2px entre segments, legende, info-bulle,
     * et vue tableau pour l'accessibilite.
     */
    type Point = { date: string; outgoing: number; incoming: number };
    let { data }: { data: Point[] } = $props();

    let hover = $state<number | null>(null);
    let showTable = $state(false);

    const H = 160;
    let width = $state(600);
    const slot = $derived(width / Math.max(1, data.length));
    const barW = $derived(Math.max(4, Math.min(28, slot * 0.6)));
    const r = $derived(Math.min(4, barW / 2));
    /** Barre arrondie en haut (4px), posee sur la base */
    const bar = (x: number, base: number, h: number, round: boolean) => {
        if (h <= 0) return "";
        const rr = round ? Math.min(r, h) : 0;
        return `M${x},${base} V${base - h + rr} Q${x},${base - h} ${x + rr},${base - h} H${x + barW - rr} Q${x + barW},${base - h} ${x + barW},${base - h + rr} V${base} Z`;
    };
    const GAP = 2;
    const max = $derived(Math.max(1, ...data.map((d) => d.outgoing + d.incoming)));
    // Graduation "ronde" pour l'axe
    const top = $derived.by(() => {
        const step = 10 ** Math.floor(Math.log10(max));
        return Math.ceil(max / step) * step;
    });
    const total = $derived(data.reduce((n, d) => n + d.outgoing + d.incoming, 0));
    const label = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    const y = (v: number) => (v / top) * H;
</script>

<div>
    <div class="flex items-center justify-between mb-3 text-xs">
        <div class="flex items-center gap-4 text-warm-muted">
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm" style="background: rgb(var(--chart-out))"></span>Envoyés</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm" style="background: rgb(var(--chart-in))"></span>Reçus</span>
        </div>
        <button class="text-warm-muted hover:text-warm-text underline-offset-2 hover:underline" onclick={() => (showTable = !showTable)}>
            {showTable ? "Graphique" : "Tableau"}
        </button>
    </div>

    {#if showTable}
        <div class="max-h-52 overflow-y-auto">
            <table class="w-full text-xs">
                <thead><tr><th class="th">Jour</th><th class="th text-right">Envoyés</th><th class="th text-right">Reçus</th></tr></thead>
                <tbody>
                    {#each data as d}
                        <tr><td class="td py-1.5">{label(d.date)}</td><td class="td py-1.5 text-right tabular-nums">{d.outgoing}</td><td class="td py-1.5 text-right tabular-nums">{d.incoming}</td></tr>
                    {/each}
                </tbody>
            </table>
        </div>
    {:else if total === 0}
        <div class="h-[188px] flex items-center justify-center text-sm text-warm-muted">Aucun message sur la période</div>
    {:else}
        <div class="relative" bind:clientWidth={width}>
            <svg width={width} height={H + 22} class="block overflow-visible" role="img" aria-label="Messages par jour : {total} au total">
                {#each [0.5, 1] as f}
                    <line x1="0" x2={width} y1={H - y(top * f)} y2={H - y(top * f)} class="stroke-warm-border" stroke-dasharray="3 3" />
                {/each}
                <line x1="0" x2={width} y1={H} y2={H} class="stroke-warm-border" />
                {#each data as d, i}
                    {@const hOut = y(d.outgoing)}
                    {@const hIn = y(d.incoming)}
                    {@const x = i * slot + (slot - barW) / 2}
                    {#if hover === i}<rect x={i * slot} y="0" width={slot} height={H} class="fill-subtle" />{/if}
                    <path d={bar(x, H, hOut, hIn <= 0)} style="fill: rgb(var(--chart-out))" />
                    <path d={bar(x, H - hOut - (hOut > 0 ? GAP : 0), hIn, true)} style="fill: rgb(var(--chart-in))" />
                    {#if i % Math.ceil(data.length / 7) === 0 || i === data.length - 1}
                        <text x={i * slot + slot / 2} y={H + 16} text-anchor="middle" class="fill-warm-muted" font-size="10">{label(d.date)}</text>
                    {/if}
                    <!-- zone de survol plus large que la barre -->
                    <rect x={i * slot} y="0" width={slot} height={H} fill="transparent" role="presentation"
                        onmouseenter={() => (hover = i)} onmouseleave={() => (hover = null)} />
                {/each}
            </svg>
            <span class="absolute -top-1 left-0 text-[10px] text-warm-muted tabular-nums">{top}</span>
            {#if hover !== null}
                {@const d = data[hover]}
                <div class="absolute -top-2 z-10 card shadow-lg px-3 py-2 text-xs pointer-events-none whitespace-nowrap"
                    style="left: {((hover + 0.5) / data.length) * 100}%; transform: translate(-50%, -100%)">
                    <p class="font-medium text-warm-text mb-1">{label(d.date)}</p>
                    <p class="flex items-center gap-1.5 text-warm-text"><span class="w-2 h-2 rounded-sm" style="background: rgb(var(--chart-out))"></span>Envoyés <b class="ml-auto pl-3 tabular-nums">{d.outgoing}</b></p>
                    <p class="flex items-center gap-1.5 text-warm-text"><span class="w-2 h-2 rounded-sm" style="background: rgb(var(--chart-in))"></span>Reçus <b class="ml-auto pl-3 tabular-nums">{d.incoming}</b></p>
                </div>
            {/if}
        </div>
    {/if}
</div>
