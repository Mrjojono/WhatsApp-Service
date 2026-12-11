<script lang="ts">
    import { base } from "$app/paths";
    import { ArrowRight } from "lucide-svelte";
    import TerminalDemo from "./TerminalDemo.svelte";
</script>

<section class="hero">
    <div>
        <p class="eyebrow">Auto-hébergé · Open source</p>
        <h1 class="title">Votre WhatsApp, piloté par API.</h1>
        <p class="lead">Liez un numéro en scannant un QR code, puis envoyez et recevez des messages depuis vos applications, votre terminal ou le dashboard.</p>
        <div class="cta">
            <a href="{base}/dashboard" class="btn-primary">Ouvrir le dashboard <ArrowRight class="icon" /></a>
            <a href="{base}/docs" class="btn-secondary">Lire la documentation</a>
        </div>
    </div>
    <TerminalDemo />
</section>

<style lang="postcss" src="./Hero.css"></style>
