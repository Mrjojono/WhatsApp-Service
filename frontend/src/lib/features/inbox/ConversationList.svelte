<script lang="ts">
    /** Colonne des conversations avec recherche. */
    import { Inbox } from "lucide-svelte";
    import { EmptyState, SearchInput, Spinner } from "$lib/components/ui";
    import ConversationItem from "./ConversationItem.svelte";
    import type { InboxPage } from "./inbox.svelte";

    let { page }: { page: InboxPage } = $props();
</script>

<aside class="column" class:hidden-mobile={!!page.selected}>
    <div class="search-bar">
        <SearchInput bind:value={page.q} placeholder="Rechercher un nom ou un numéro" oninput={() => page.searchConversations()} />
    </div>
    <div class="items">
        {#if page.conversations === null}
            <Spinner />
        {:else if page.conversations.length === 0}
            <EmptyState icon={Inbox} title={page.q ? "Aucun résultat" : "Aucune conversation"} text={page.q ? "" : "Les messages reçus et envoyés apparaîtront ici."} />
        {:else}
            {#each page.conversations as c (c.chatId)}
                <ConversationItem conversation={c} active={page.selected === c.chatId} onSelect={() => page.open(c.chatId)} />
            {/each}
        {/if}
    </div>
</aside>

<style lang="postcss" src="./ConversationList.css"></style>
