<script lang="ts">
    /** Tiroir du journal des livraisons d'un webhook. */
    import { KeyRound, RefreshCw, RotateCcw } from "lucide-svelte";
    import type { Webhook } from "$lib/api/types";
    import { Badge, Drawer } from "$lib/components/ui";
    import { dateTime, relative } from "$lib/utils/format";
    import { DELIVERY_BADGE, DeliveryLog } from "./deliveries.svelte";

    let { webhook, onClose, onRotate }: { webhook: Webhook | null; onClose: () => void; onRotate: (w: Webhook) => void } = $props();

    let log = $state<DeliveryLog | null>(null);
    $effect(() => {
        log = webhook ? new DeliveryLog(webhook.id) : null;
    });
    $effect(() => {
        void log?.filter;
        log?.load();
    });
</script>

<Drawer open={!!webhook} title="Livraisons" subtitle={webhook?.url} {onClose} wide>
    {#if log}
        <div class="toolbar">
            <select class="input input-sm" bind:value={log.filter}>
                <option value="">Toutes</option>
                <option value="success">Réussies</option>
                <option value="failed">Échouées</option>
                <option value="pending">En attente</option>
            </select>
            <button class="icon-btn" onclick={() => log?.load()} aria-label="Rafraîchir"><RefreshCw class="icon" /></button>
        </div>
        {#if log.items.length === 0}
            <p class="empty">Aucune livraison</p>
        {:else}
            <ul class="list">
                {#each log.items as d (d.id)}
                    {@const badge = DELIVERY_BADGE[d.status]}
                    <li class="card">
                        <button class="summary" onclick={() => log?.toggle(d.id)}>
                            <Badge label={badge.label} tone={badge.tone} />
                            <span class="event">{d.event}</span>
                            <span class="muted small">{d.responseCode ?? "—"}</span>
                            <span class="muted small when" title={dateTime(d.createdAt)}>{relative(d.createdAt)}</span>
                        </button>
                        {#if log.expanded === d.id}
                            <div class="details">
                                <p class="muted">
                                    {d.attempts} tentative(s){d.durationMs !== null ? ` · ${d.durationMs} ms` : ""} · événement <span class="mono">{d.eventId}</span>
                                </p>
                                {#if d.lastError}<p class="error">{d.lastError}</p>{/if}
                                <pre class="code-block payload">{JSON.stringify(d.payload, null, 2)}</pre>
                                <button class="btn-secondary btn-sm" onclick={() => log?.redeliver(d)}><RotateCcw class="icon-sm" />Renvoyer</button>
                            </div>
                        {/if}
                    </li>
                {/each}
            </ul>
        {/if}
    {/if}
    {#snippet footer()}
        {#if webhook}
            <button class="btn-ghost btn-sm" onclick={() => onRotate(webhook)}><KeyRound class="icon-sm" />Régénérer le secret</button>
        {/if}
    {/snippet}
</Drawer>

<style lang="postcss" src="./DeliveryLogDrawer.css"></style>
