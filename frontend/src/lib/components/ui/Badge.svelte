<script lang="ts">
    /** Etiquette de statut. `status` donne libelle + couleur (labels.ts) ; `label`/`tone` les forcent. */
    import { PENDING_STATUSES, STATUS, type Tone } from "$lib/utils/labels";

    let { status, label, tone }: { status?: string; label?: string; tone?: Tone } = $props();

    const info = $derived(status ? STATUS[status] : undefined);
    const t = $derived(tone ?? info?.tone ?? "gray");
    const pulsing = $derived(!!status && PENDING_STATUSES.has(status));
</script>

<span
    class="badge"
    class:green={t === "green"}
    class:yellow={t === "yellow"}
    class:red={t === "red"}
    class:blue={t === "blue"}
    class:purple={t === "purple"}
    class:gray={t === "gray"}
>
    {#if pulsing}<span class="dot"></span>{/if}
    {label ?? info?.label ?? status}
</span>

<style lang="postcss" src="./Badge.css"></style>
