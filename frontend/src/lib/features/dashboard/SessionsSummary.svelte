<script lang="ts">
    /** Etat des sessions (6 premieres). */
    import { base } from "$app/paths";
    import type { Session } from "$lib/api/types";
    import { Badge } from "$lib/components/ui";

    let { sessions }: { sessions: Session[] } = $props();
</script>

<div class="card card-body">
    <div class="head">
        <h2 class="section-title">Sessions</h2>
        <a href="{base}/sessions" class="link small">Gérer</a>
    </div>
    {#if sessions.length === 0}
        <p class="empty">Aucune session</p>
    {:else}
        <ul class="list">
            {#each sessions.slice(0, 6) as s (s.id)}
                <li class="item">
                    <span class="dot" class:online={s.status === "connected"} class:pending={s.status === "connecting" || s.status === "reconnecting" || s.status === "qr_required"}></span>
                    <div class="who">
                        <p class="name">{s.name}</p>
                        <p class="phone">{s.phoneNumber ? `+${s.phoneNumber}` : "non liée"}</p>
                    </div>
                    <Badge status={s.status} />
                </li>
            {/each}
        </ul>
    {/if}
</div>

<style lang="postcss" src="./SessionsSummary.css"></style>
