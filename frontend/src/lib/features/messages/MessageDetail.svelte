<script lang="ts">
    /** Tiroir de detail d'un message : contenu, chronologie, donnees techniques, diffusion. */
    import { base } from "$app/paths";
    import { Ban, Radio, RotateCcw } from "lucide-svelte";
    import { Badge, Drawer } from "$lib/components/ui";
    import { dateTime, phone } from "$lib/utils/format";
    import { MESSAGE_TYPES } from "$lib/utils/labels";
    import MediaPreview from "./MediaPreview.svelte";
    import { canCancel, canRetry, type MessagesPage } from "./messages.svelte";

    let { page }: { page: MessagesPage } = $props();

    const m = $derived(page.detail);
    const pendingInBroadcast = $derived(page.broadcast ? (page.broadcast.byStatus.queued ?? 0) + (page.broadcast.byStatus.scheduled ?? 0) : 0);
</script>

<Drawer open={!!m} title="Détail du message" subtitle={m?.id} onClose={() => (page.detail = null)}>
    {#if m}
        <div class="detail">
            <div class="status">
                <Badge status={m.status} />
                <span class="muted">{m.direction === "incoming" ? "Reçu" : "Envoyé"} · {MESSAGE_TYPES[m.type] ?? m.type}</span>
            </div>
            {#if m.error}<p class="notice-danger">{m.error}</p>{/if}
            {#if m.media}<MediaPreview media={m.media} />{/if}
            {#if m.body}<p class="body">{m.body}</p>{/if}

            <dl class="props facts">
                <dt>Correspondant</dt>
                <dd><a class="link" href="{base}/inbox?chat={encodeURIComponent(m.chatId)}">{m.pushName ?? phone(m.chatId)}</a></dd>
                <dt>Session</dt><dd class="mono">{m.sessionId ?? "—"}</dd>
                <dt>Créé</dt><dd>{dateTime(m.createdAt)}</dd>
                {#if m.scheduledAt}<dt>Programmé</dt><dd>{dateTime(m.scheduledAt)}</dd>{/if}
                {#if m.sentAt}<dt>Envoyé</dt><dd>{dateTime(m.sentAt)}</dd>{/if}
                {#if m.deliveredAt && m.direction === "outgoing"}<dt>Distribué</dt><dd>{dateTime(m.deliveredAt)}</dd>{/if}
                {#if m.readAt}<dt>Lu</dt><dd>{dateTime(m.readAt)}</dd>{/if}
                {#if m.attempts}<dt>Tentatives</dt><dd>{m.attempts}</dd>{/if}
                {#if m.externalId}<dt>ID WhatsApp</dt><dd class="mono breakable">{m.externalId}</dd>{/if}
            </dl>

            {#if m.payload && Object.keys(m.payload).length}
                <details class="tech">
                    <summary>Données techniques</summary>
                    <pre class="code-block">{JSON.stringify(m.payload, null, 2)}</pre>
                </details>
            {/if}

            {#if page.broadcast && m.broadcastId}
                <div class="card broadcast">
                    <p class="broadcast-title"><Radio class="icon-sm" />Diffusion ({page.broadcast.total} destinataires)</p>
                    <div class="counts">
                        {#each Object.entries(page.broadcast.byStatus) as [status, n] (status)}
                            <span class="count"><Badge {status} />{n}</span>
                        {/each}
                    </div>
                    {#if pendingInBroadcast > 0}
                        <button class="btn-danger btn-sm" onclick={() => page.cancelBroadcast(m.broadcastId!)}><Ban class="icon-sm" />Annuler les envois restants</button>
                    {/if}
                </div>
            {/if}
        </div>
    {/if}
    {#snippet footer()}
        {#if m && canCancel(m)}
            <button class="btn-danger btn-block" onclick={() => page.cancel(m)}><Ban class="icon" />Annuler l'envoi</button>
        {:else if m && canRetry(m)}
            <button class="btn-primary btn-block" onclick={() => page.retry(m)}><RotateCcw class="icon" />Relancer</button>
        {/if}
    {/snippet}
</Drawer>

<style lang="postcss" src="./MessageDetail.css"></style>
