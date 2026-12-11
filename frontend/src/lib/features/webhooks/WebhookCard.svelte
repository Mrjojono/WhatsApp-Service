<script lang="ts">
    /** Ligne d'un webhook : activation, URL, evenements, livraisons 24 h, actions. */
    import { FlaskConical, KeyRound, Pencil, Trash2 } from "lucide-svelte";
    import type { Webhook } from "$lib/api/types";
    import { Toggle } from "$lib/components/ui";
    import { eventLabel, type WebhooksPage } from "./webhooks.svelte";

    let { webhook: w, page }: { webhook: Webhook; page: WebhooksPage } = $props();

    const testing = $derived(page.testing === w.id);
</script>

<div class="card webhook">
    <Toggle checked={w.active} label={w.active ? "Actif" : "Inactif"} onchange={() => page.toggle(w)} />

    <button class="target" onclick={() => (page.selected = w)}>
        <p class="url" class:inactive={!w.active}>{w.url}</p>
        <p class="events">{w.description ? `${w.description} · ` : ""}{w.events.map(eventLabel).join(", ")}</p>
    </button>

    {#if w.last24h}
        <div class="stats" title="Livraisons sur 24 h">
            <span class="ok">{w.last24h.success} ✓</span>
            {#if w.last24h.failed}<span class="ko">{w.last24h.failed} ✗</span>{/if}
            {#if w.last24h.pending}<span class="wait">{w.last24h.pending} …</span>{/if}
        </div>
    {/if}

    <div class="tools">
        <button class="btn-secondary btn-sm" onclick={() => page.test(w)} disabled={testing}><FlaskConical class="icon-sm" />{testing ? "…" : "Tester"}</button>
        <button class="icon-btn" onclick={() => page.showSecret(w)} title="Voir le secret"><KeyRound class="icon" /></button>
        <button class="icon-btn" onclick={() => page.editDraft(w)} title="Modifier"><Pencil class="icon" /></button>
        <button class="icon-btn-danger" onclick={() => page.remove(w)} title="Supprimer"><Trash2 class="icon" /></button>
    </div>
</div>

<style lang="postcss" src="./WebhookCard.css"></style>
