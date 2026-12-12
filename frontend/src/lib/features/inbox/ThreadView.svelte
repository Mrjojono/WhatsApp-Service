<script lang="ts">
    /** Colonne du fil de discussion selectionne. */
    import { Inbox } from "lucide-svelte";
    import { EmptyState, Spinner } from "$lib/components/ui";
    import type { InboxPage } from "./inbox.svelte";
    import MessageBubble from "./MessageBubble.svelte";
    import ReplyBox from "./ReplyBox.svelte";
    import ThreadHeader from "./ThreadHeader.svelte";

    let { page }: { page: InboxPage } = $props();
</script>

<section class="column" class:hidden-mobile={!page.selected}>
    {#if !page.selected}
        <div class="placeholder">
            <EmptyState icon={Inbox} title="Sélectionnez une conversation" text="Répondez directement à vos clients depuis le dashboard." />
        </div>
    {:else}
        <ThreadHeader {page} />
        <div bind:this={page.scroller} class="messages">
            {#if page.hasMore}
                <div class="older"><button class="btn-ghost btn-sm" onclick={() => page.loadOlder()}>Messages plus anciens</button></div>
            {/if}
            {#if page.loadingThread && page.thread.length === 0}<Spinner />{/if}
            {#each page.grouped as g (g.day)}
                <div class="day"><span>{g.day}</span></div>
                {#each g.items as m (m.id)}<MessageBubble message={m} />{/each}
            {/each}
        </div>
        <ReplyBox {page} />
    {/if}
</section>

<style lang="postcss" src="./ThreadView.css"></style>
