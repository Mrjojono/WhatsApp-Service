<script lang="ts">
    /** Modale de creation / edition de webhook (URL, description, evenements). */
    import { Modal } from "$lib/components/ui";
    import { WEBHOOK_EVENTS } from "$lib/utils/labels";
    import type { WebhookDraft } from "./webhooks.svelte";

    let { draft, onClose, onSave }: { draft: WebhookDraft | null; onClose: () => void; onSave: (d: WebhookDraft) => void } = $props();
</script>

<Modal open={!!draft} title={draft?.id ? "Modifier le webhook" : "Nouveau webhook"} {onClose}>
    {#if draft}
        <form
            id="wh-form"
            class="form"
            onsubmit={(e) => {
                e.preventDefault();
                onSave(draft);
            }}
        >
            <div>
                <label class="label" for="wurl">URL (HTTPS recommandé)</label>
                <input id="wurl" class="input mono" type="url" required bind:value={draft.url} placeholder="https://mon-serveur.com/whatsapp" />
            </div>
            <div>
                <label class="label" for="wdesc">Description</label>
                <input id="wdesc" class="input" bind:value={draft.description} placeholder="CRM, bot…" maxlength="200" />
            </div>
            <fieldset>
                <legend class="label">Événements</legend>
                <div class="events">
                    {#each WEBHOOK_EVENTS as ev (ev.id)}
                        <label class="check">
                            <input type="checkbox" value={ev.id} bind:group={draft.events} />
                            {ev.label} <code class="event-id">{ev.id}</code>
                        </label>
                    {/each}
                </div>
            </fieldset>
        </form>
    {/if}
    {#snippet footer()}
        <button class="btn-secondary" onclick={onClose}>Annuler</button>
        <button class="btn-primary" type="submit" form="wh-form" disabled={!draft?.events.length}>Enregistrer</button>
    {/snippet}
</Modal>

<style lang="postcss" src="./WebhookForm.css"></style>
