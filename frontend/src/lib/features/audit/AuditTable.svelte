<script lang="ts">
    /** Tableau du journal d'audit. */
    import type { AuditLog } from "$lib/api/types";
    import { dateTime, relative } from "$lib/utils/format";
    import { ACTOR_TYPES } from "$lib/utils/labels";
    import { actionLabel, targetLabel } from "./audit.svelte";

    let { items, showTenant = false }: { items: AuditLog[]; showTenant?: boolean } = $props();
</script>

<div class="table-wrap">
    <table class="data-table">
        <thead>
            <tr>
                <th class="th">Date</th>
                <th class="th">Action</th>
                <th class="th hide-sm">Cible</th>
                {#if showTenant}<th class="th">Tenant</th>{/if}
                <th class="th">Auteur</th>
                <th class="th hide-md">IP</th>
            </tr>
        </thead>
        <tbody>
            {#each items as a (a.id)}
                <tr>
                    <td class="td small muted nowrap" title={dateTime(a.createdAt)}>{relative(a.createdAt)}</td>
                    <td class="td">
                        <p class="action">{actionLabel(a.action)}</p>
                        <p class="code">{a.action}</p>
                    </td>
                    <td class="td hide-sm mono muted">{targetLabel(a)}</td>
                    {#if showTenant}<td class="td small">{a.tenantName ?? "—"}</td>{/if}
                    <td class="td small">
                        {ACTOR_TYPES[a.actorType] ?? a.actorType}
                        {#if a.actorId}<span class="mono muted">{a.actorId}</span>{/if}
                    </td>
                    <td class="td hide-md mono muted">{a.ip ?? ""}</td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style lang="postcss" src="./AuditTable.css"></style>
