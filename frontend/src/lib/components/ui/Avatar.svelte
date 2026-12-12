<script lang="ts">
    /** Pastille ronde avec initiales (couleur stable derivee du nom) ou icone de groupe. */
    import { Users } from "lucide-svelte";
    import { initials } from "$lib/utils/format";
    import { avatarTone } from "./avatar";

    let { name, group = false, small = false }: { name: string | null; group?: boolean; small?: boolean } = $props();

    const tone = $derived(avatarTone(name));
</script>

<div
    class="avatar"
    class:small
    class:green={tone === "green"}
    class:blue={tone === "blue"}
    class:yellow={tone === "yellow"}
    class:red={tone === "red"}
    class:gray={tone === "gray"}
>
    {#if group}<Users class="icon" />{:else}{initials(name)}{/if}
</div>

<style lang="postcss" src="./Avatar.css"></style>
