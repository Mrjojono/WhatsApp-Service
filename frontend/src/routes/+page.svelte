<script lang="ts">
    /** Page d'accueil publique ; les sections sont dans lib/features/landing. */
    import { FeatureGrid, Hero, Highlights, LandingFooter, LandingHeader } from "$lib/features/landing";
</script>

<svelte:head><title>WhatsApp Service — API WhatsApp auto-hébergée</title></svelte:head>

<div class="landing">
    <LandingHeader />
    <main class="main">
        <Hero />
        <FeatureGrid />
        <Highlights />
    </main>
    <LandingFooter />
</div>

<style lang="postcss" src="./page.css"></style>
