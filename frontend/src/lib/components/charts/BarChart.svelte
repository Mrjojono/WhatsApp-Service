<script lang="ts">
    /**
     * Messages par jour (envoyes / recus), barres empilees.
     * Palette validee clair/sombre (--chart-out / --chart-in), legende, info-bulle et vue tableau.
     */
    import { CHART_HEIGHT, dayLabel, layout, type DailyPoint } from "./bar-chart";

    let { data }: { data: DailyPoint[] } = $props();

    let width = $state(600);
    let hover = $state<number | null>(null);
    let showTable = $state(false);

    const chart = $derived(layout(data, width));
    const total = $derived(data.reduce((n, d) => n + d.outgoing + d.incoming, 0));
    const hovered = $derived(hover === null ? null : data[hover]);
</script>

<div>
    <div class="toolbar">
        <div class="legend">
            <span class="key"><span class="swatch out"></span>Envoyés</span>
            <span class="key"><span class="swatch in"></span>Reçus</span>
        </div>
        <button class="switch" onclick={() => (showTable = !showTable)}>{showTable ? "Graphique" : "Tableau"}</button>
    </div>

    {#if showTable}
        <div class="table-box">
            <table class="data-table">
                <thead><tr><th class="th">Jour</th><th class="th num">Envoyés</th><th class="th num">Reçus</th></tr></thead>
                <tbody>
                    {#each data as d (d.date)}
                        <tr><td class="td cell">{dayLabel(d.date)}</td><td class="td cell num">{d.outgoing}</td><td class="td cell num">{d.incoming}</td></tr>
                    {/each}
                </tbody>
            </table>
        </div>
    {:else if total === 0}
        <div class="empty">Aucun message sur la période</div>
    {:else}
        <div class="plot" bind:clientWidth={width}>
            <svg {width} height={CHART_HEIGHT + 22} role="img" aria-label="Messages par jour : {total} au total">
                {#each chart.grid as gy (gy)}
                    <line x1="0" x2={width} y1={gy} y2={gy} class="gridline" stroke-dasharray="3 3" />
                {/each}
                <line x1="0" x2={width} y1={CHART_HEIGHT} y2={CHART_HEIGHT} class="gridline" />
                {#each chart.bars as b, i (b.point.date)}
                    {#if hover === i}<rect x={b.slotX} y="0" width={chart.slot} height={CHART_HEIGHT} class="hover-bg" />{/if}
                    <path d={b.out} class="bar-out" />
                    <path d={b.in} class="bar-in" />
                    {#if b.showLabel}
                        <text x={b.center} y={CHART_HEIGHT + 16} text-anchor="middle" class="axis-label">{dayLabel(b.point.date)}</text>
                    {/if}
                    <!-- zone de survol plus large que la barre -->
                    <rect x={b.slotX} y="0" width={chart.slot} height={CHART_HEIGHT} fill="transparent" role="presentation"
                        onmouseenter={() => (hover = i)} onmouseleave={() => (hover = null)} />
                {/each}
            </svg>
            <span class="axis-max">{chart.top}</span>
            {#if hovered && hover !== null}
                <div class="card tooltip" style:left="{((hover + 0.5) / data.length) * 100}%">
                    <p class="tip-title">{dayLabel(hovered.date)}</p>
                    <p class="tip-row"><span class="swatch small out"></span>Envoyés <b>{hovered.outgoing}</b></p>
                    <p class="tip-row"><span class="swatch small in"></span>Reçus <b>{hovered.incoming}</b></p>
                </div>
            {/if}
        </div>
    {/if}
</div>

<style lang="postcss" src="./BarChart.css"></style>
