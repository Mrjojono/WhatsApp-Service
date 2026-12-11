<script lang="ts">
    /** Liaison d'une session : QR code (renouvele en direct) ou code d'appairage. */
    import { CheckCircle2, Smartphone } from "lucide-svelte";
    import type { Session } from "$lib/api/types";
    import { Spinner } from "$lib/components/ui";
    import { LinkTracker } from "./link-panel.svelte";

    let { sessionId, onConnected }: { sessionId: string; onConnected?: (s: Session) => void } = $props();

    // svelte-ignore state_referenced_locally
    const tracker = new LinkTracker(sessionId, onConnected);
    $effect(() => tracker.start());

    const qr = $derived(tracker.qr);
</script>

{#if !qr}
    <Spinner />
{:else if tracker.connected}
    <div class="done">
        <span class="ok"><CheckCircle2 class="w-12 h-12" /></span>
        <p class="done-title">WhatsApp connecté</p>
        {#if tracker.session}
            <p class="muted">+{tracker.session.phoneNumber}{tracker.session.pushName ? ` · ${tracker.session.pushName}` : ""}</p>
        {/if}
    </div>
{:else if qr.pairingCode}
    <div class="center">
        <p class="caption">Code d'appairage</p>
        <p class="code">{qr.pairingCode}</p>
        <ol class="steps">
            <li>Ouvrez WhatsApp sur le téléphone</li>
            <li>Réglages → <b>Appareils connectés</b> → Connecter un appareil</li>
            <li>Choisissez <b>« Connecter avec un numéro de téléphone »</b> et saisissez le code</li>
        </ol>
    </div>
{:else if qr.qrCode}
    <div class="center">
        <div class="qr-frame"><img src={qr.qrCode} alt="QR code WhatsApp" class="qr" /></div>
        <ol class="steps">
            <li>Ouvrez WhatsApp sur le téléphone</li>
            <li>Réglages → <b>Appareils connectés</b> → Connecter un appareil</li>
            <li>Scannez ce code (il se renouvelle automatiquement)</li>
        </ol>
    </div>
{:else if tracker.stopped}
    <div class="stopped">
        <span class="faded"><Smartphone class="w-10 h-10" /></span>
        La session est arrêtée. Relancez-la pour obtenir un nouveau QR code.
    </div>
{:else}
    <Spinner text="Connexion à WhatsApp…" />
{/if}

<style lang="postcss" src="./LinkPanel.css"></style>
