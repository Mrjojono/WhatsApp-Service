<script lang="ts">
    /** Menu deroulant (bouton « … ») ; se ferme au clic exterieur ou apres une action. */
    import { Ellipsis } from "lucide-svelte";
    import type { MenuItem } from "./types";

    let { items, label = "Actions" }: { items: MenuItem[]; label?: string } = $props();
    let open = $state(false);

    function select(item: MenuItem) {
        open = false;
        item.onSelect();
    }
</script>

<svelte:window onclick={() => (open = false)} />

<div class="menu">
    <button
        class="icon-btn"
        aria-label={label}
        aria-expanded={open}
        onclick={(e) => {
            e.stopPropagation();
            open = !open;
        }}
    >
        <Ellipsis class="icon" />
    </button>
    {#if open}
        <div class="card list" role="menu">
            {#each items.filter((i) => !i.hidden) as item (item.label)}
                <button class="item" class:danger={item.danger} role="menuitem" onclick={() => select(item)}>
                    {#if item.icon}<item.icon class="icon-sm" />{/if}{item.label}
                </button>
            {/each}
        </div>
    {/if}
</div>

<style lang="postcss" src="./Menu.css"></style>
