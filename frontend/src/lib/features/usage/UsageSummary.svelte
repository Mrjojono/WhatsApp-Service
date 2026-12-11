<script lang="ts">
    /** Totaux de consommation et limites du tenant. */
    import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Paperclip } from "lucide-svelte";
    import type { Usage } from "$lib/api/types";
    import { StatCard } from "$lib/components/ui";
    import { bytes, number } from "$lib/utils/format";
    import LimitBar from "./LimitBar.svelte";

    let { usage }: { usage: Usage } = $props();
</script>

<div class="stats">
    <StatCard icon={ArrowUpRight} label="Envoyés" value={number(usage.totals.messagesSent)} />
    <StatCard icon={ArrowDownLeft} label="Reçus" value={number(usage.totals.messagesReceived)} />
    <StatCard icon={AlertTriangle} label="Échecs" value={number(usage.totals.messagesFailed)} alert={usage.totals.messagesFailed > 0} />
    <StatCard icon={Paperclip} label="Médias" value={number(usage.totals.mediaFiles)} sub={bytes(usage.totals.mediaBytes)} />
</div>

<div class="card card-body limits">
    <h2 class="section-title">Limites</h2>
    <LimitBar label="Sessions WhatsApp" used={usage.limits.sessions.used} max={usage.limits.sessions.max} />
    <dl class="props">
        <dt>Requêtes API</dt><dd>{usage.limits.requestsPerMinute} / minute</dd>
        <dt>Envois</dt><dd>{usage.limits.sendRatePerSecond} / seconde par session</dd>
        <dt>Taille max d'un média</dt><dd>{bytes(usage.limits.mediaMaxBytes)}</dd>
    </dl>
</div>

<style lang="postcss" src="./UsageSummary.css"></style>
