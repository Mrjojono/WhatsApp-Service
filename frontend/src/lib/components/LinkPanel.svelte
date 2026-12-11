<script lang="ts">
    /** Liaison d'une session : QR code (rafraichi en direct) ou code d'appairage. */
    import { CheckCircle2, Loader2, Smartphone } from "lucide-svelte";
    import { api } from "$lib/api";
    import { live } from "$lib/stores.svelte";
    import type { Session } from "$lib/types";

    let { sessionId, onConnected }: { sessionId: string; onConnected?: (s: Session) => void } = $props();
    let session = $state<Session | null>(null);

    async function load() {
        session = (await api.sessions.get(sessionId)).session;
        if (session.status === "connected") onConnected?.(session);
    }

    $effect(() => {
        void load();
        // Mise a jour immediate via le flux temps reel + filet de securite par sondage
        const off = live.on((e) => e.event === "session.status" && e.data.sessionId === sessionId && load());
        const timer = setInterval(load, live.connected ? 15000 : 3000);
        return () => {
            off();
            clearInterval(timer);
        };
    });
</script>

{#if !session}
    <div class="flex justify-center py-10"><Loader2 class="w-6 h-6 animate-spin text-warm-muted" /></div>
{:else if session.status === "connected"}
    <div class="text-center py-8">
        <CheckCircle2 class="w-12 h-12 text-forest mx-auto" />
        <p class="text-sm font-medium mt-3">WhatsApp connecté</p>
        <p class="text-sm text-warm-muted">+{session.phoneNumber} {session.pushName ? `· ${session.pushName}` : ""}</p>
    </div>
{:else if session.pairingCode}
    <div class="text-center py-4">
        <p class="text-xs text-warm-muted mb-3">Code d'appairage</p>
        <p class="font-mono text-3xl tracking-[0.3em] font-semibold text-forest">{session.pairingCode}</p>
        <ol class="text-left text-sm text-warm-muted mt-6 space-y-1.5 list-decimal list-inside">
            <li>Ouvrez WhatsApp sur le téléphone</li>
            <li>Réglages → <b>Appareils connectés</b> → Connecter un appareil</li>
            <li>Choisissez <b>« Connecter avec un numéro de téléphone »</b> et saisissez le code</li>
        </ol>
    </div>
{:else if session.qrCode}
    <div class="text-center">
        <div class="inline-block p-3 bg-white rounded-xl border border-warm-border">
            <img src={session.qrCode} alt="QR code WhatsApp" class="w-60 h-60" />
        </div>
        <ol class="text-left text-sm text-warm-muted mt-5 space-y-1.5 list-decimal list-inside">
            <li>Ouvrez WhatsApp sur le téléphone</li>
            <li>Réglages → <b>Appareils connectés</b> → Connecter un appareil</li>
            <li>Scannez ce code (il se renouvelle automatiquement)</li>
        </ol>
    </div>
{:else if session.status === "disconnected" || session.status === "logged_out"}
    <div class="text-center py-8 text-sm text-warm-muted">
        <Smartphone class="w-10 h-10 mx-auto mb-3 opacity-50" />
        La session est arrêtée{session.lastDisconnectReason === "qr_timeout" ? " : le QR code a expiré sans être scanné" : ""}.
    </div>
{:else}
    <div class="text-center py-10 text-sm text-warm-muted">
        <Loader2 class="w-6 h-6 animate-spin mx-auto mb-3" />
        Connexion à WhatsApp…
    </div>
{/if}
