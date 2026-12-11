<script lang="ts">
    /** Etat du service : URL, disponibilite, dependances (base, Redis...). */
    import { onMount } from "svelte";
    import { Server } from "lucide-svelte";
    import { serviceOrigin, ServiceStatus } from "./settings.svelte";

    const status = new ServiceStatus();
    onMount(() => status.load());
</script>

<section class="card card-body block">
    <h2 class="section-title title-icon"><Server class="icon" />État du service</h2>
    <dl class="props">
        <dt>API</dt><dd class="mono">{serviceOrigin()}</dd>
        <dt>Disponibilité</dt><dd>{status.uptimeLabel}</dd>
        {#each Object.entries(status.checks) as [name, state] (name)}
            <dt class="name">{name}</dt>
            <dd class:ok={state === "ok"} class:ko={state !== "ok"}>{state === "ok" ? "Opérationnel" : state}</dd>
        {/each}
    </dl>
</section>

<style lang="postcss" src="./ServiceCard.css"></style>
