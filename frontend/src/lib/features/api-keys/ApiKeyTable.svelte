<script lang="ts">
    /** Tableau des cles API. */
    import { Trash2 } from "lucide-svelte";
    import type { ApiKey } from "$lib/api/types";
    import { Badge } from "$lib/components/ui";
    import { dateTime, relative } from "$lib/utils/format";
    import { keyState, type ApiKeysPage } from "./api-keys.svelte";

    let { keys, page }: { keys: ApiKey[]; page: ApiKeysPage } = $props();

    const STATE_BADGE = {
        expired: { label: "Expirée", tone: "gray" },
        active: { label: "Active", tone: "green" },
        revoked: { label: "Révoquée", tone: "red" },
    } as const;
</script>

<div class="table-wrap">
    <table class="data-table">
        <thead>
            <tr>
                <th class="th">Libellé</th>
                <th class="th">Clé</th>
                {#if page.adminView}<th class="th">Tenant</th>{/if}
                <th class="th">Statut</th>
                <th class="th">Dernière utilisation</th>
                <th class="th hide-sm">Expire</th>
                <th class="th tools"></th>
            </tr>
        </thead>
        <tbody>
            {#each keys as k (k.id)}
                {@const badge = STATE_BADGE[keyState(k)]}
                <tr>
                    <td class="td label-cell">{k.label}{#if page.isCurrent(k)}<span class="current">(cette session)</span>{/if}</td>
                    <td class="td mono muted">{k.keyPrefix ? `${k.keyPrefix}…` : "ancienne clé"}</td>
                    {#if page.adminView}<td class="td small">{k.tenantName}</td>{/if}
                    <td class="td"><Badge label={badge.label} tone={badge.tone} /></td>
                    <td class="td small muted" title={dateTime(k.lastUsed)}>{k.lastUsed ? relative(k.lastUsed) : "jamais"}</td>
                    <td class="td small muted hide-sm">{k.expiresAt ? dateTime(k.expiresAt) : "—"}</td>
                    <td class="td actions">
                        <button class="btn-ghost btn-sm" onclick={() => page.toggle(k)}>{k.active ? "Révoquer" : "Réactiver"}</button>
                        <button class="icon-btn-danger" onclick={() => page.remove(k)} aria-label="Supprimer"><Trash2 class="icon" /></button>
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style lang="postcss" src="./ApiKeyTable.css"></style>
