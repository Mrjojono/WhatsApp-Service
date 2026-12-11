<script lang="ts">
    /** Tableau des messages (clic = detail). */
    import { ArrowDownLeft, ArrowUpRight, Radio } from "lucide-svelte";
    import type { Message } from "$lib/api/types";
    import { Badge } from "$lib/components/ui";
    import { dateTime, messagePreview, phone, relative } from "$lib/utils/format";
    import { MESSAGE_TYPES } from "$lib/utils/labels";

    let { messages, scheduled = false, onOpen }: { messages: Message[]; scheduled?: boolean; onOpen: (m: Message) => void } = $props();
</script>

<div class="table-wrap">
    <table class="data-table">
        <thead>
            <tr>
                <th class="th dir"></th>
                <th class="th">Correspondant</th>
                <th class="th">Message</th>
                <th class="th hide-sm">Type</th>
                <th class="th">Statut</th>
                <th class="th num">{scheduled ? "Prévu" : "Date"}</th>
            </tr>
        </thead>
        <tbody>
            {#each messages as m (m.id)}
                <tr class="row-hover clickable" onclick={() => onOpen(m)}>
                    <td class="td dir">
                        {#if m.direction === "incoming"}
                            <span class="in"><ArrowDownLeft class="icon" /></span>
                        {:else}
                            <span class="out"><ArrowUpRight class="icon" /></span>
                        {/if}
                    </td>
                    <td class="td">
                        <p class="who">{m.pushName ?? phone(m.chatId)}</p>
                        {#if m.pushName}<p class="sub">{phone(m.chatId)}</p>{/if}
                    </td>
                    <td class="td preview">
                        <p class="text">{messagePreview(m)}</p>
                        {#if m.broadcastId}<span class="tag"><Radio class="w-3 h-3" />diffusion</span>{/if}
                    </td>
                    <td class="td hide-sm sub">{MESSAGE_TYPES[m.type] ?? m.type}</td>
                    <td class="td"><Badge status={m.status} /></td>
                    <td class="td num sub nowrap" title={dateTime(m.createdAt)}>{scheduled ? dateTime(m.scheduledAt) : relative(m.createdAt)}</td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style lang="postcss" src="./MessageTable.css"></style>
