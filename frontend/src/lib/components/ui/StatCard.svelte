<script lang="ts">
    /** Indicateur chiffre (KPI), cliquable si `href`. */
    let {
        icon: Icon,
        label,
        value,
        sub = "",
        href,
        alert = false,
    }: { icon: any; label: string; value: string | number; sub?: string; href?: string; alert?: boolean } = $props();
</script>

<svelte:element this={href ? "a" : "div"} {href} class="card stat" class:clickable={!!href}>
    <div class="head">
        <Icon class="icon" />
        <span class="label-text">{label}</span>
    </div>
    <p class="value" class:alert>{value}</p>
    {#if sub}<p class="sub">{sub}</p>{/if}
</svelte:element>

<style lang="postcss" src="./StatCard.css"></style>
