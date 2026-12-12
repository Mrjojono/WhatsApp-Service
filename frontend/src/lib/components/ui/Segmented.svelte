<script lang="ts" generics="T extends string">
    /** Onglets compacts (choix exclusif). `value` est liable. */
    import type { SegmentOption } from "./types";

    let {
        options,
        value = $bindable(),
        stretch = false,
        onchange,
    }: { options: SegmentOption<T>[]; value: T; stretch?: boolean; onchange?: (v: T) => void } = $props();

    function select(id: T) {
        value = id;
        onchange?.(id);
    }
</script>

<div class="segmented" class:stretch role="tablist">
    {#each options as o (o.id)}
        <button type="button" role="tab" class="tab" class:active={value === o.id} aria-selected={value === o.id} onclick={() => select(o.id)}>
            {#if o.icon}<o.icon class="icon-sm" />{/if}{o.label}
        </button>
    {/each}
</div>

<style lang="postcss" src="./Segmented.css"></style>
