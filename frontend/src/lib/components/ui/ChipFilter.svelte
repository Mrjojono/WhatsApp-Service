<script lang="ts">
    /**
     * Pastilles de filtre (ex. tags de contacts).
     * - `multiple=false` : `selected` contient 0 ou 1 valeur, avec une pastille « Tous ».
     * - `multiple=true`  : selection multiple.
     */
    let {
        items,
        selected = $bindable([]),
        multiple = false,
        allLabel = "Tous",
        onchange,
    }: {
        items: Array<{ value: string; count?: number }>;
        selected?: string[];
        multiple?: boolean;
        allLabel?: string;
        onchange?: (selected: string[]) => void;
    } = $props();

    function toggle(value: string) {
        const on = selected.includes(value);
        if (multiple) selected = on ? selected.filter((v) => v !== value) : [...selected, value];
        else selected = on ? [] : [value];
        onchange?.(selected);
    }

    function clear() {
        selected = [];
        onchange?.(selected);
    }
</script>

<div class="chips">
    {#if !multiple}
        <button type="button" class="chip" class:on={selected.length === 0} onclick={clear}>{allLabel}</button>
    {/if}
    {#each items as item (item.value)}
        <button type="button" class="chip" class:on={selected.includes(item.value)} onclick={() => toggle(item.value)}>
            {item.value}
            {#if item.count !== undefined}<span class="count">{item.count}</span>{/if}
        </button>
    {/each}
</div>

<style lang="postcss" src="./ChipFilter.css"></style>
