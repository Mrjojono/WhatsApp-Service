<script lang="ts">
    /** Prise en main de la CLI wsvc. */
    import { Terminal } from "lucide-svelte";
    import { CodeBlock } from "$lib/components/ui";
    import { serviceOrigin } from "./settings.svelte";

    const code = `wsvc login --url ${serviceOrigin()}
wsvc sessions new Support   # affiche le QR code dans le terminal
wsvc send 22890123456 "Bonjour !"
wsvc tail                   # evenements en direct`;
</script>

<section class="card card-body block">
    <h2 class="section-title title-icon"><Terminal class="icon" />Ligne de commande</h2>
    <p class="muted text">Le CLI <code class="kbd">wsvc</code> donne accès à tout le service depuis un terminal (sessions, envoi, suivi en direct…).</p>
    <CodeBlock {code} />
</section>

<style lang="postcss" src="./CliCard.css"></style>
