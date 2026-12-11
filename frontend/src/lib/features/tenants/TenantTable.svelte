<script lang="ts">
    /** Tableau des tenants avec compteurs et actions. */
    import { LogIn, Pencil, Trash2 } from "lucide-svelte";
    import type { Tenant } from "$lib/api/types";
    import { Badge } from "$lib/components/ui";
    import { dateTime } from "$lib/utils/format";
    import type { TenantsPage } from "./tenants.svelte";

    let { tenants, page }: { tenants: Tenant[]; page: TenantsPage } = $props();
</script>

<div class="table-wrap">
    <table class="data-table">
        <thead>
            <tr>
                <th class="th">Nom</th>
                <th class="th">Statut</th>
                <th class="th num">Sessions</th>
                <th class="th num">Messages</th>
                <th class="th num hide-sm">Contacts</th>
                <th class="th num hide-sm">Clés</th>
                <th class="th hide-md">Créé</th>
                <th class="th tools"></th>
            </tr>
        </thead>
        <tbody>
            {#each tenants as t (t.id)}
                <tr class:suspended={t.status === "suspended"}>
                    <td class="td name">{t.name}</td>
                    <td class="td">
                        <button onclick={() => page.toggleStatus(t)} title="Changer le statut"><Badge status={t.status} /></button>
                    </td>
                    <td class="td num">{t.counts.sessions}{t.maxSessions !== null ? ` / ${t.maxSessions}` : ""}</td>
                    <td class="td num">{t.counts.messages}</td>
                    <td class="td num hide-sm">{t.counts.contacts}</td>
                    <td class="td num hide-sm">{t.counts.apiKeys}</td>
                    <td class="td hide-md muted small">{dateTime(t.createdAt)}</td>
                    <td class="td actions">
                        <button class="icon-btn" onclick={() => page.actAs(t)} title="Agir en tant que ce tenant" disabled={t.status !== "active"}><LogIn class="icon" /></button>
                        <button class="icon-btn" onclick={() => page.editDraft(t)} title="Modifier"><Pencil class="icon" /></button>
                        <button class="icon-btn-danger" onclick={() => page.remove(t)} title="Supprimer"><Trash2 class="icon" /></button>
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style lang="postcss" src="./TenantTable.css"></style>
