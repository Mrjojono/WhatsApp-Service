<script lang="ts">
    /** Derniers messages envoyes / recus. */
    import { base } from "$app/paths";
    import { ArrowDownLeft, ArrowUpRight } from "lucide-svelte";
    import type { Message } from "$lib/api/types";
    import { Badge } from "$lib/components/ui";
    import { messagePreview, phone, relative } from "$lib/utils/format";

    let { messages }: { messages: Message[] } = $props();
</script>

<div class="card">
    <div class="head">
        <h2 class="section-title">Activité récente</h2>
        <a href="{base}/messages" class="link small">Tout voir</a>
    </div>
    {#if messages.length === 0}
        <p class="empty">Aucun message pour l'instant</p>
    {:else}
        <ul>
            {#each messages as m (m.id)}
                <li class="row">
                    {#if m.direction === "incoming"}
                        <span class="in"><ArrowDownLeft class="icon" /></span>
                    {:else}
                        <span class="out"><ArrowUpRight class="icon" /></span>
                    {/if}
                    <a href="{base}/inbox?chat={encodeURIComponent(m.chatId)}" class="who">{m.pushName ?? phone(m.chatId)}</a>
                    <span class="preview">{messagePreview(m)}</span>
                    <Badge status={m.status} />
                    <span class="when">{relative(m.createdAt)}</span>
                </li>
            {/each}
        </ul>
    {/if}
</div>

<style lang="postcss" src="./RecentActivity.css"></style>
