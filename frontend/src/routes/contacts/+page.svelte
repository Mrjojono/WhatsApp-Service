<script lang="ts">
    /** Contacts : la logique est dans lib/features/contacts/contacts.svelte.ts */
    import { Contact as ContactIcon, Plus, Upload } from "lucide-svelte";
    import { ChipFilter, EmptyState, PageHeader, Pagination, SearchInput } from "$lib/components/ui";
    import { ContactForm, ContactsPage, ContactTable, ImportModal } from "$lib/features/contacts";

    const ctrl = new ContactsPage();
    const tagItems = $derived(ctrl.tags.map((t) => ({ value: t.tag, count: t.count })));

    $effect(() => {
        void [ctrl.q, ctrl.tagFilter, ctrl.page];
        ctrl.reload();
    });
</script>

<div class="page">
    <PageHeader title="Contacts" subtitle="Carnet d'adresses. Les tags servent à cibler les diffusions.">
        {#snippet actions()}
            <button class="btn-secondary" onclick={() => (ctrl.importOpen = true)}><Upload class="icon" />Importer</button>
            <button class="btn-primary" onclick={() => ctrl.edit()}><Plus class="icon" />Ajouter</button>
        {/snippet}
    </PageHeader>

    <div class="filters">
        <SearchInput bind:value={ctrl.q} placeholder="Nom ou numéro" oninput={() => (ctrl.page = 1)} />
        <ChipFilter items={tagItems} bind:selected={ctrl.tagFilter} onchange={() => (ctrl.page = 1)} />
    </div>

    <div class="card list">
        {#if ctrl.contacts && ctrl.contacts.length === 0}
            <EmptyState
                icon={ContactIcon}
                title={ctrl.filtered ? "Aucun résultat" : "Aucun contact"}
                text={ctrl.filtered ? "" : "Ajoutez des contacts ou importez un fichier CSV."}
            />
        {:else}
            <ContactTable contacts={ctrl.contacts ?? []} page={ctrl} />
            {#if ctrl.meta}
                <Pagination page={ctrl.page} totalPages={ctrl.meta.totalPages} total={ctrl.meta.total} onPageChange={(n) => (ctrl.page = n)} />
            {/if}
        {/if}
    </div>
</div>

<ContactForm draft={ctrl.editing} onClose={() => (ctrl.editing = null)} onSave={(d) => ctrl.save(d)} />
<ImportModal open={ctrl.importOpen} onClose={() => (ctrl.importOpen = false)} onImport={(csv) => ctrl.importCsv(csv)} />

<style lang="postcss" src="./page.css"></style>
