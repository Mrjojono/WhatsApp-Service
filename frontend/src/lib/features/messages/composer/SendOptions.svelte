<script lang="ts">
    /** Session d'envoi et programmation. */
    import { Clock } from "lucide-svelte";
    import { toLocalInput } from "$lib/utils/format";
    import type { ComposerForm } from "./composer.svelte";

    let { form }: { form: ComposerForm } = $props();

    const sessionLabel = (s: ComposerForm["sessions"][number]) =>
        `${s.name}${s.phoneNumber ? ` (+${s.phoneNumber})` : ""}${s.status !== "connected" ? " — hors ligne" : ""}`;
</script>

<div class="form-grid">
    <div>
        <label class="label" for="session">Envoyer depuis</label>
        <select id="session" class="input" bind:value={form.sessionId}>
            <option value="">Automatique{form.connectedSessions.length ? "" : " (aucune connectée)"}</option>
            {#each form.sessions as s (s.id)}
                <option value={s.id} disabled={s.status !== "connected" && !form.scheduleOn}>{sessionLabel(s)}</option>
            {/each}
        </select>
    </div>
    <div>
        <label class="label schedule" for="when">
            <input type="checkbox" bind:checked={form.scheduleOn} /> <Clock class="w-3 h-3" /> Programmer
        </label>
        <input id="when" type="datetime-local" class="input" bind:value={form.scheduledAt} disabled={!form.scheduleOn} min={toLocalInput(new Date())} />
    </div>
</div>

{#if form.connectedSessions.length === 0 && !form.scheduleOn}
    <p class="notice-warn">Aucune session connectée : connectez un WhatsApp dans « Sessions » ou programmez l'envoi.</p>
{/if}

<style lang="postcss" src="./SendOptions.css"></style>
