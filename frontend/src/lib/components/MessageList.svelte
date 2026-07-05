<script lang="ts">
    import MessageBadge from "./MessageBadge.svelte";

    let {
        messages,
        loading,
        emptyText = "Aucun message",
    }: {
        messages: any[];
        loading: boolean;
        emptyText?: string;
    } = $props();

    function formatDate(d: string) {
        return new Date(d).toLocaleString("fr-FR");
    }
</script>

{#if loading}
    <div class="divide-y divide-warm-border">
        {#each { length: 4 } as _}
            <div class="px-5 py-3 space-y-2">
                <div class="flex items-center justify-between">
                    <div class="w-24 h-3.5 bg-[#F0EDE8] rounded" />
                    <div class="w-16 h-3.5 bg-[#F0EDE8] rounded" />
                </div>
                <div class="w-3/4 h-3.5 bg-[#F0EDE8] rounded" />
            </div>
        {/each}
    </div>
{:else if messages.length === 0}
    <div class="p-8 text-center text-sm text-warm-muted">{emptyText}</div>
{:else}
    <div class="divide-y divide-warm-border max-h-96 overflow-y-auto">
        {#each messages as msg}
            <div class="px-5 py-3">
                <div class="flex items-center justify-between mb-1">
                    <span class="text-xs font-medium text-warm-text">
                        {msg.direction === "incoming" ? "← " + (msg.from || "inconnu") : "+" + msg.to}
                    </span>
                    <MessageBadge status={msg.status} direction={msg.direction} />
                </div>
                <p class="text-sm text-warm-muted line-clamp-2">{msg.body}</p>
                <div class="flex items-center gap-3 mt-1">
                    <span class="text-[11px] text-warm-muted">
                        {formatDate(msg.createdAt)}
                    </span>
                    {#if msg.sentAt}
                        <span class="text-[11px] text-green-600">
                            envoyé {formatDate(msg.sentAt)}
                        </span>
                    {/if}
                </div>
            </div>
        {/each}
    </div>
{/if}
