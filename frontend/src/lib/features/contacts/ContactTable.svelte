<script lang="ts">
    /** Tableau des contacts. */
    import { base } from "$app/paths";
    import { MessageCircle, Pencil, Trash2 } from "lucide-svelte";
    import type { Contact } from "$lib/api/types";
    import { Avatar } from "$lib/components/ui";
    import type { ContactsPage } from "./contacts.svelte";

    let { contacts, page }: { contacts: Contact[]; page: ContactsPage } = $props();
</script>

<div class="table-wrap">
    <table class="data-table">
        <thead>
            <tr><th class="th">Nom</th><th class="th">Numéro</th><th class="th hide-sm">Tags</th><th class="th tools"></th></tr>
        </thead>
        <tbody>
            {#each contacts as c (c.id)}
                <tr class="row-hover">
                    <td class="td">
                        <div class="identity">
                            <Avatar name={c.name} small />
                            <div class="names">
                                <p class="name">{c.name}</p>
                                {#if c.notes}<p class="notes">{c.notes}</p>{/if}
                            </div>
                        </div>
                    </td>
                    <td class="td mono">+{c.phone}</td>
                    <td class="td hide-sm">
                        <div class="tags">{#each c.tags as t (t)}<span class="tag">{t}</span>{/each}</div>
                    </td>
                    <td class="td actions">
                        <a href="{base}/inbox?chat={c.phone}" class="icon-btn" title="Conversation"><MessageCircle class="icon" /></a>
                        <button class="icon-btn" onclick={() => page.edit(c)} aria-label="Modifier"><Pencil class="icon" /></button>
                        <button class="icon-btn-danger" onclick={() => page.remove(c)} aria-label="Supprimer"><Trash2 class="icon" /></button>
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style lang="postcss" src="./ContactTable.css"></style>
