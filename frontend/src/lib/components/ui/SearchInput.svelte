<script lang="ts">
    /** Champ de recherche avec icone. `value` est liable (bind:value). */
    import { Search } from "lucide-svelte";

    let {
        value = $bindable(""),
        placeholder = "Rechercher",
        oninput,
    }: { value?: string; placeholder?: string; oninput?: () => void } = $props();
</script>

<div class="search">
    <span class="glyph"><Search class="icon" /></span>
    <input class="input field" {placeholder} bind:value {oninput} type="search" />
</div>

<style lang="postcss" src="./SearchInput.css"></style>
