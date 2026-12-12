<script lang="ts">
    /** Historique des connexions / deconnexions d'une session. */
    import { api } from "$lib/api";
    import type { Session, SessionEvent } from "$lib/api/types";
    import { Badge, Drawer, Spinner } from "$lib/components/ui";
    import { dateTime, relative } from "$lib/utils/format";
    import { DISCONNECT_REASONS } from "$lib/utils/labels";

    let { session, onClose }: { session: Session | null; onClose: () => void } = $props();

    let events = $state<SessionEvent[] | null>(null);
    $effect(() => {
        events = null;
        if (session) api.sessions.events(session.id, 50).then((e) => (events = e)).catch(() => (events = []));
    });
</script>

<Drawer open={!!session} title="Historique" subtitle={session?.name} {onClose}>
    {#if events === null}
        <Spinner />
    {:else if events.length === 0}
        <p class="empty">Aucun événement enregistré</p>
    {:else}
        <ol class="timeline">
            {#each events as e (e.id)}
                <li class="event">
                    <Badge status={e.status} />
                    <span class="reason">{e.reason ? (DISCONNECT_REASONS[e.reason] ?? e.reason) : ""}</span>
                    <span class="when" title={dateTime(e.createdAt)}>{relative(e.createdAt)}</span>
                </li>
            {/each}
        </ol>
    {/if}
</Drawer>

<style lang="postcss" src="./SessionHistory.css"></style>
