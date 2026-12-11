<script lang="ts">
    /** Ligne d'une conversation : avatar, nom, dernier message, compteur sans reponse. */
    import type { Conversation } from "$lib/api/types";
    import { Avatar } from "$lib/components/ui";
    import { messagePreview, phone, relative } from "$lib/utils/format";

    let { conversation: c, active, onSelect }: { conversation: Conversation; active: boolean; onSelect: () => void } = $props();
</script>

<button class="item" class:active onclick={onSelect}>
    <Avatar name={c.name ?? c.chatId} group={c.isGroup} />
    <div class="body">
        <div class="line">
            <p class="name">{c.name ?? phone(c.chatId)}</p>
            <span class="when">{relative(c.lastMessage.createdAt)}</span>
        </div>
        <div class="line">
            <p class="last">{c.lastMessage.direction === "outgoing" ? "Vous : " : ""}{messagePreview(c.lastMessage)}</p>
            {#if c.unanswered > 0}<span class="unread">{c.unanswered}</span>{/if}
        </div>
    </div>
</button>

<style lang="postcss" src="./ConversationItem.css"></style>
