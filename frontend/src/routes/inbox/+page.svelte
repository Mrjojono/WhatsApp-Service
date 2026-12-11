<script lang="ts">
    /** Conversations : la logique est dans lib/features/inbox/inbox.svelte.ts */
    import { page } from "$app/state";
    import { ConversationList, InboxPage, ThreadView } from "$lib/features/inbox";

    const ctrl = new InboxPage(page.url.searchParams.get("chat"));

    $effect(() => {
        ctrl.loadConversations();
    });
    $effect(() => {
        if (ctrl.selected) ctrl.loadThread(ctrl.selected);
    });
    $effect(() => ctrl.watch());
</script>

<div class="inbox">
    <ConversationList page={ctrl} />
    <ThreadView page={ctrl} />
</div>

<style lang="postcss" src="./page.css"></style>
