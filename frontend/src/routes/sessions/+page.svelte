<script lang="ts">
    /** Sessions WhatsApp : la logique est dans lib/features/sessions/sessions.svelte.ts */
    import { page } from "$app/state";
    import { Plus, Smartphone } from "lucide-svelte";
    import { auth, toast } from "$lib/state";
    import { EmptyState, Modal, PageHeader, Skeleton } from "$lib/components/ui";
    import { CreateSessionModal, LinkPanel, RenameModal, SessionCard, SessionHistory, SessionsPage } from "$lib/features/sessions";

    const ctrl = new SessionsPage(page.url.searchParams.has("new"));

    $effect(() => {
        void ctrl.showAll;
        ctrl.load();
    });
    $effect(() => ctrl.watch());
</script>

<div class="page">
    <PageHeader title="Sessions WhatsApp" subtitle="Chaque session est un numéro WhatsApp lié au service (comme WhatsApp Web).">
        {#snippet actions()}
            {#if auth.isAdmin}
                <label class="check muted"><input type="checkbox" bind:checked={ctrl.showAll} /> Tous les tenants</label>
            {/if}
            <button class="btn-primary" onclick={() => (ctrl.createOpen = true)}><Plus class="icon" />Connecter un numéro</button>
        {/snippet}
    </PageHeader>

    {#if ctrl.sessions === null}
        <div class="cards">
            {#each { length: 3 } as _, i (i)}
                <div class="card card-body skeleton-card"><Skeleton width="120px" /><Skeleton width="80px" height="14px" /></div>
            {/each}
        </div>
    {:else if ctrl.sessions.length === 0}
        <div class="card">
            <EmptyState icon={Smartphone} title="Aucune session" text="Connectez un numéro WhatsApp en scannant un QR code depuis l'application.">
                <button class="btn-primary" onclick={() => (ctrl.createOpen = true)}><Plus class="icon" />Connecter un numéro</button>
            </EmptyState>
        </div>
    {:else}
        <div class="cards">
            {#each ctrl.sessions as s (s.id)}
                <SessionCard session={s} page={ctrl} showTenant={ctrl.showAll} />
            {/each}
        </div>
    {/if}
</div>

<CreateSessionModal open={ctrl.createOpen} onClose={() => (ctrl.createOpen = false)} onCreated={(s) => ctrl.onCreated(s)} />

<Modal open={!!ctrl.linking} title={ctrl.linking ? `Lier « ${ctrl.linking.name} »` : ""} onClose={() => ctrl.closeLinking()}>
    {#if ctrl.linking}
        <LinkPanel sessionId={ctrl.linking.id} onConnected={() => toast("WhatsApp connecté !", "success")} />
    {/if}
</Modal>

<RenameModal session={ctrl.renaming} onClose={() => (ctrl.renaming = null)} onSave={(s, name) => ctrl.rename(s, name)} />
<SessionHistory session={ctrl.historyOf} onClose={() => (ctrl.historyOf = null)} />

<style lang="postcss" src="./page.css"></style>
