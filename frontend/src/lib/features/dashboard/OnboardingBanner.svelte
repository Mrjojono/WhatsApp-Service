<script lang="ts">
    /** Invitation a connecter un premier numero. */
    import { base } from "$app/paths";
    import { Smartphone } from "lucide-svelte";
</script>

<div class="card banner">
    <span class="glyph"><Smartphone class="w-8 h-8" /></span>
    <div class="text">
        <p class="section-title">Connectez votre premier WhatsApp</p>
        <p class="muted">Créez une session et scannez le QR code pour commencer à envoyer et recevoir des messages.</p>
    </div>
    <a href="{base}/sessions?new=1" class="btn-primary">Connecter un numéro</a>
</div>

<style lang="postcss" src="./OnboardingBanner.css"></style>
