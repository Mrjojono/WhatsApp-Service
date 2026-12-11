<script lang="ts">
    /** Bulle d'un message dans le fil (media, localisation, boutons, statut). */
    import { MapPin, MousePointerClick } from "lucide-svelte";
    import type { Message } from "$lib/api/types";
    import { MediaPreview } from "$lib/features/messages";
    import { messagePreview, time } from "$lib/utils/format";
    import StatusTicks from "./StatusTicks.svelte";
    import { mapsUrl } from "./thread";

    let { message: m }: { message: Message } = $props();

    const out = $derived(m.direction === "outgoing");
</script>

<div class="row" class:out>
    <div class="bubble" class:mine={out}>
        {#if m.participant && !out}<p class="author">{m.pushName ?? m.participant}</p>{/if}
        {#if m.media}<div class="media"><MediaPreview media={m.media} /></div>{/if}

        {#if m.type === "location" && m.payload}
            <a class="location" target="_blank" rel="noreferrer" href={mapsUrl(m.payload as { latitude: number; longitude: number })}>
                <MapPin class="icon" />{m.payload.name ?? "Voir la position"}
            </a>
        {:else if m.type === "interactive_reply"}
            <p class="text reply"><MousePointerClick class="icon-sm" />{m.body}</p>
        {:else if m.body}
            <p class="text">{m.body}</p>
        {:else if !m.media}
            <p class="text placeholder">{messagePreview(m)}</p>
        {/if}

        {#if m.type === "interactive" && m.payload?.buttons}
            <div class="buttons">
                {#each m.payload.buttons as b, i (i)}<span class="button">{b.text}</span>{/each}
            </div>
        {/if}

        <div class="meta">
            {time(m.createdAt)}
            {#if out}<StatusTicks message={m} />{/if}
        </div>
    </div>
</div>

<style lang="postcss" src="./MessageBubble.css"></style>
