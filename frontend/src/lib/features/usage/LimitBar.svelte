<script lang="ts">
    /** Jauge d'utilisation d'une limite. */
    import { percent } from "./usage.svelte";

    let { label, used, max }: { label: string; used: number; max: number } = $props();

    const pct = $derived(percent(used, max));
</script>

<div class="limit">
    <div class="line">
        <span>{label}</span>
        <span class="value">{used} / {max}</span>
    </div>
    <div class="track" role="meter" aria-valuenow={used} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
        <div class="fill" class:warn={pct >= 80} class:full={pct >= 100} style:width="{pct}%"></div>
    </div>
</div>

<style lang="postcss" src="./LimitBar.css"></style>
