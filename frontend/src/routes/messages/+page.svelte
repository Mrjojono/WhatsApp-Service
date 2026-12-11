<script lang="ts">
    /** Messages : la logique est dans lib/features/messages/messages.svelte.ts */
    import { page } from "$app/state";
    import { MessageSquare, Radio, RefreshCw, Send } from "lucide-svelte";
    import { EmptyState, PageHeader, Pagination, SearchInput, Segmented } from "$lib/components/ui";
    import { ComposeDrawer, MESSAGE_TABS, MessageDetail, MessagesPage, MessageTable } from "$lib/features/messages";

    const ctrl = new MessagesPage(page.url.searchParams.get("status"));

    $effect(() => {
        void [ctrl.tab, ctrl.page, ctrl.q];
        ctrl.reload();
    });
    $effect(() => ctrl.watch());
</script>

<div class="page page-wide">
    <PageHeader title="Messages" subtitle="Historique complet, envois programmés et échecs.">
        {#snippet actions()}
            <button class="btn-secondary" onclick={() => (ctrl.compose = "broadcast")}><Radio class="icon" />Diffusion</button>
            <button class="btn-primary" onclick={() => (ctrl.compose = "single")}><Send class="icon" />Nouveau message</button>
        {/snippet}
    </PageHeader>

    <div class="filters">
        <Segmented options={MESSAGE_TABS} value={ctrl.tab} onchange={(t) => ctrl.setTab(t)} />
        <SearchInput bind:value={ctrl.q} placeholder="Rechercher dans le texte" oninput={() => (ctrl.page = 1)} />
        <button class="icon-btn" onclick={() => ctrl.load()} aria-label="Rafraîchir"><RefreshCw class="icon" /></button>
    </div>

    <div class="card list">
        {#if ctrl.messages && ctrl.messages.length === 0}
            <EmptyState icon={MessageSquare} title="Aucun message" text={ctrl.q ? "Aucun message ne correspond à la recherche." : "Rien à afficher dans cet onglet."} />
        {:else}
            <MessageTable messages={ctrl.messages ?? []} scheduled={ctrl.tab === "scheduled"} onOpen={(m) => ctrl.open(m)} />
            {#if ctrl.meta}
                <Pagination page={ctrl.page} totalPages={ctrl.meta.totalPages} total={ctrl.meta.total} onPageChange={(n) => (ctrl.page = n)} />
            {/if}
        {/if}
    </div>
</div>

<MessageDetail page={ctrl} />
<ComposeDrawer mode={ctrl.compose} onClose={() => (ctrl.compose = null)} onSent={() => ctrl.onSent()} />

<style lang="postcss" src="./page.css"></style>
