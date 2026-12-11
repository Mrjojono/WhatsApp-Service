<script lang="ts">
    import { base } from "$app/paths";
    import { Contact as ContactIcon, MessageCircle, Pencil, Plus, Search, Trash2, Upload } from "lucide-svelte";
    import { api } from "$lib/api";
    import { confirm, toast, toastError } from "$lib/stores.svelte";
    import type { Contact } from "$lib/types";
    import Avatar from "$lib/components/Avatar.svelte";
    import EmptyState from "$lib/components/EmptyState.svelte";
    import Modal from "$lib/components/Modal.svelte";
    import Pagination from "$lib/components/Pagination.svelte";

    let data = $state<{ contacts: Contact[]; total: number; totalPages: number } | null>(null);
    let tags = $state<Array<{ tag: string; count: number }>>([]);
    let q = $state("");
    let tag = $state("");
    let p = $state(1);

    let editing = $state<{ id?: string; name: string; phone: string; tags: string; notes: string } | null>(null);
    let importOpen = $state(false);
    let csv = $state("");
    let importing = $state(false);

    async function load() {
        try {
            const [list, t] = await Promise.all([api.contacts.list({ q: q || undefined, tag: tag || undefined, page: p, limit: 50 }), api.contacts.tags()]);
            data = list;
            tags = t.tags;
        } catch (e) {
            toastError(e);
        }
    }

    let timer: ReturnType<typeof setTimeout>;
    $effect(() => {
        void q;
        void tag;
        void p;
        clearTimeout(timer);
        timer = setTimeout(load, 200);
    });

    function edit(c?: Contact) {
        editing = c
            ? { id: c.id, name: c.name, phone: c.phone, tags: c.tags.join(", "), notes: c.notes ?? "" }
            : { name: "", phone: "", tags: tag, notes: "" };
    }

    async function save(e: SubmitEvent) {
        e.preventDefault();
        if (!editing) return;
        const body = {
            name: editing.name.trim(),
            phone: editing.phone,
            tags: editing.tags.split(",").map((t) => t.trim()).filter(Boolean),
            notes: editing.notes.trim() || null,
        };
        try {
            if (editing.id) await api.contacts.update(editing.id, body);
            else await api.contacts.save(body);
            toast("Contact enregistré", "success");
            editing = null;
            load();
        } catch (err) {
            toastError(err);
        }
    }

    async function remove(c: Contact) {
        if (!(await confirm({ title: `Supprimer ${c.name} ?`, danger: true, confirmLabel: "Supprimer" }))) return;
        await api.contacts.remove(c.id).then(load).catch(toastError);
    }

    async function onCsvFile(e: Event) {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) csv = await file.text();
    }

    async function runImport() {
        importing = true;
        try {
            const res = await api.contacts.importCsv(csv);
            toast(`${res.created} créé(s), ${res.updated} mis à jour`, "success");
            if (res.errors.length) toast(`${res.errors.length} ligne(s) ignorée(s)`, "error");
            importOpen = false;
            csv = "";
            load();
        } catch (err) {
            toastError(err);
        }
        importing = false;
    }
</script>

<div class="p-4 lg:p-6 max-w-6xl mx-auto space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h1 class="page-title">Contacts</h1>
            <p class="page-sub">Carnet d'adresses. Les tags servent à cibler les diffusions.</p>
        </div>
        <div class="flex gap-2">
            <button class="btn-secondary" onclick={() => (importOpen = true)}><Upload class="w-4 h-4" />Importer</button>
            <button class="btn-primary" onclick={() => edit()}><Plus class="w-4 h-4" />Ajouter</button>
        </div>
    </div>

    <div class="flex flex-wrap items-center gap-2">
        <div class="relative flex-1 min-w-48 max-w-sm">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-warm-muted" />
            <input class="input pl-9" placeholder="Nom ou numéro" bind:value={q} oninput={() => (p = 1)} />
        </div>
        <button class="px-2.5 py-1 rounded-full text-xs border {tag === '' ? 'bg-moss-light border-sage text-forest' : 'border-warm-border text-warm-muted'}" onclick={() => (tag = "")}>Tous</button>
        {#each tags as t}
            <button class="px-2.5 py-1 rounded-full text-xs border {tag === t.tag ? 'bg-moss-light border-sage text-forest' : 'border-warm-border text-warm-muted hover:bg-subtle'}"
                onclick={() => { tag = tag === t.tag ? "" : t.tag; p = 1; }}>
                {t.tag} <span class="opacity-60">{t.count}</span>
            </button>
        {/each}
    </div>

    <div class="card overflow-hidden">
        {#if data && data.contacts.length === 0}
            <EmptyState icon={ContactIcon} title={q || tag ? "Aucun résultat" : "Aucun contact"} text={q || tag ? "" : "Ajoutez des contacts ou importez un fichier CSV."} />
        {:else}
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead><tr><th class="th">Nom</th><th class="th">Numéro</th><th class="th hidden md:table-cell">Tags</th><th class="th w-32"></th></tr></thead>
                    <tbody>
                        {#each data?.contacts ?? [] as c (c.id)}
                            <tr class="hover:bg-subtle/50">
                                <td class="td">
                                    <div class="flex items-center gap-3">
                                        <Avatar name={c.name} size="w-8 h-8" />
                                        <div class="min-w-0"><p class="font-medium truncate">{c.name}</p>
                                            {#if c.notes}<p class="text-xs text-warm-muted truncate max-w-xs">{c.notes}</p>{/if}</div>
                                    </div>
                                </td>
                                <td class="td font-mono text-xs">+{c.phone}</td>
                                <td class="td hidden md:table-cell">
                                    <div class="flex flex-wrap gap-1">{#each c.tags as t}<span class="text-[11px] px-2 py-0.5 rounded-full bg-subtle text-warm-muted">{t}</span>{/each}</div>
                                </td>
                                <td class="td text-right whitespace-nowrap">
                                    <a href="{base}/inbox?chat={c.phone}" class="icon-btn inline-block" title="Conversation"><MessageCircle class="w-4 h-4" /></a>
                                    <button class="icon-btn" onclick={() => edit(c)} aria-label="Modifier"><Pencil class="w-4 h-4" /></button>
                                    <button class="icon-btn hover:text-danger" onclick={() => remove(c)} aria-label="Supprimer"><Trash2 class="w-4 h-4" /></button>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
            {#if data}<Pagination page={p} totalPages={data.totalPages} total={data.total} onPageChange={(n) => (p = n)} />{/if}
        {/if}
    </div>
</div>

<Modal open={!!editing} title={editing?.id ? "Modifier le contact" : "Nouveau contact"} onClose={() => (editing = null)}>
    {#if editing}
        <form id="contact-form" class="space-y-4" onsubmit={save}>
            <div><label class="label" for="cn">Nom</label><input id="cn" class="input" bind:value={editing.name} required maxlength="100" /></div>
            <div><label class="label" for="cp">Numéro (format international)</label><input id="cp" class="input" bind:value={editing.phone} required placeholder="22890123456" /></div>
            <div><label class="label" for="ct">Tags (séparés par des virgules)</label><input id="ct" class="input" bind:value={editing.tags} placeholder="client, vip" /></div>
            <div><label class="label" for="cnotes">Notes</label><textarea id="cnotes" class="input" rows="2" bind:value={editing.notes}></textarea></div>
        </form>
    {/if}
    {#snippet footer()}
        <button class="btn-secondary" onclick={() => (editing = null)}>Annuler</button>
        <button class="btn-primary" type="submit" form="contact-form">Enregistrer</button>
    {/snippet}
</Modal>

<Modal open={importOpen} title="Importer des contacts" onClose={() => (importOpen = false)} size="max-w-lg">
    <div class="space-y-3">
        <p class="text-sm text-warm-muted">Format : <code class="kbd">nom,numéro,tags</code> (tags séparés par <code class="kbd">|</code>). L'en-tête est facultatif. Un numéro existant est mis à jour.</p>
        <input type="file" accept=".csv,text/csv,text/plain" class="text-sm" onchange={onCsvFile} />
        <textarea class="input font-mono text-xs" rows="8" bind:value={csv} placeholder={"name,phone,tags\nAma,22890000001,client|vip\nKofi,22890000002,client"}></textarea>
    </div>
    {#snippet footer()}
        <button class="btn-secondary" onclick={() => (importOpen = false)}>Annuler</button>
        <button class="btn-primary" onclick={runImport} disabled={!csv.trim() || importing}>{importing ? "Import…" : "Importer"}</button>
    {/snippet}
</Modal>
