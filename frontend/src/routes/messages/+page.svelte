<script lang="ts">
    import { onMount } from "svelte";
    import { sendMessage, listMessages, listSessions } from "$lib/api";
    import { addToast } from "$lib/stores";
    import { RefreshCw } from "lucide-svelte";
    import Skeleton from "$lib/components/Skeleton.svelte";

    let to = $state("");
    let text = $state("");
    let sending = $state(false);
    let messages = $state<any[]>([]);
    let loading = $state(true);
    let page = $state(1);
    let totalPages = $state(1);

    let sessions = $state<any[]>([]);
    let selectedSession = $state("");

    onMount(async () => {
        await loadSessions();
        refresh();
    });

    async function loadSessions() {
        try {
            const res = await listSessions();
            sessions = res.sessions;
            // Auto-sélectionner la première session connectée
            if (!selectedSession) {
                const connected = sessions.find(
                    (s: any) => s.status === "connected",
                );
                if (connected) selectedSession = connected.sessionId;
            }
        } catch {
            /* pas de sessions */
        }
    }

    async function refresh() {
        loading = true;
        try {
            const res = await listMessages(page);
            messages = res.messages;
            totalPages = res.totalPages;
        } catch (e: any) {
            addToast(e.message, "error");
        }
        loading = false;
    }

    async function handleSend() {
        const phone = to.replace(/[^0-9]/g, "");
        if (!phone || !text.trim()) {
            addToast("Numéro et texte requis", "error");
            return;
        }
        sending = true;
        try {
            const sessionId = selectedSession || undefined;
            await sendMessage(
                phone,
                text.trim(),
                undefined,
                undefined,
                sessionId,
            );
            addToast("Message mis en file d'attente", "success");
            text = "";
            await refresh();
        } catch (e: any) {
            addToast(e.message, "error");
        }
        sending = false;
    }

    function goToPage(p: number) {
        page = p;
        refresh();
    }
</script>

<div class="w-full">
    <h2 class="text-lg font-semibold text-warm-text mb-1">Messages</h2>
    <p class="text-sm text-warm-muted mb-6">
        Envoyer et consulter les messages
    </p>

    <!-- Send form -->
    <div class="bg-white rounded-xl border border-warm-border p-5 mb-6">
        <h3 class="text-sm font-medium text-warm-text mb-4">
            Envoyer un message
        </h3>
        <div class="space-y-3">
            <div>
                <label
                    for="session"
                    class="block text-xs text-warm-muted mb-1.5"
                    >Session WhatsApp</label
                >
                <select
                    id="session"
                    bind:value={selectedSession}
                    class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                >
                    <option value="">Auto (première session connectée)</option>
                    {#each sessions as s}
                        <option
                            value={s.sessionId}
                            disabled={s.status !== "connected"}
                        >
                            {s.sessionId}
                            {s.status === "connected"
                                ? "(Connectée)"
                                : s.status === "connecting"
                                  ? "(En attente)"
                                  : "(Déconnectée)"}
                        </option>
                    {/each}
                </select>
            </div>
            <div>
                <label for="to" class="block text-xs text-warm-muted mb-1.5"
                    >Numéro du destinataire</label
                >
                <input
                    id="to"
                    type="tel"
                    bind:value={to}
                    placeholder="22890123456"
                    class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                />
            </div>
            <div>
                <label for="text" class="block text-xs text-warm-muted mb-1.5"
                    >Message</label
                >
                <textarea
                    id="text"
                    bind:value={text}
                    placeholder="Votre message..."
                    rows="3"
                    class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white resize-none"
                ></textarea>
            </div>
            <button
                onclick={handleSend}
                disabled={sending || !to.trim() || !text.trim()}
                class="px-5 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
                {sending ? "Envoi..." : "Envoyer"}
            </button>
        </div>
    </div>

    <!-- Message history -->
    <div class="bg-white rounded-xl border border-warm-border">
        <div
            class="px-5 py-3 border-b border-warm-border flex items-center justify-between"
        >
            <span class="text-sm font-medium text-warm-text">Historique</span>
            <button
                onclick={refresh}
                class="text-xs text-warm-muted hover:text-warm-text"
                ><RefreshCw class="w-3.5 h-3.5 inline" /></button
            >
        </div>

        {#if loading}
            <div class="divide-y divide-warm-border">
                {#each { length: 4 } as _}
                    <div class="px-5 py-3 space-y-2">
                        <div class="flex items-center justify-between">
                            <Skeleton width="100px" height="14px" />
                            <Skeleton width="80px" height="14px" />
                        </div>
                        <Skeleton width="80%" height="14px" />
                    </div>
                {/each}
            </div>
        {:else if messages.length === 0}
            <div class="p-8 text-center text-sm text-warm-muted">
                Aucun message envoyé.
            </div>
        {:else}
            <div class="divide-y divide-warm-border max-h-96 overflow-y-auto">
                {#each messages as msg}
                    <div class="px-5 py-3">
                        <div class="flex items-center justify-between mb-1">
                            <span class="text-xs font-medium text-warm-text"
                                >+{msg.to}</span
                            >
                            <div class="flex items-center gap-2">
                                <span
                                    class="text-xs px-1.5 py-0.5 rounded-full font-medium"
                                    class:bg-green-100={msg.status === "sent"}
                                    class:text-green-800={msg.status === "sent"}
                                    class:bg-blue-100={msg.status === "pending"}
                                    class:text-blue-800={msg.status ===
                                        "pending"}
                                    class:bg-red-100={msg.status === "failed"}
                                    class:text-red-800={msg.status === "failed"}
                                >
                                    {msg.status}
                                </span>
                            </div>
                        </div>
                        <p class="text-sm text-warm-muted line-clamp-2">
                            {msg.body}
                        </p>
                        <div class="flex items-center gap-3 mt-1">
                            <span class="text-[11px] text-warm-muted">
                                créé {new Date(msg.createdAt).toLocaleString(
                                    "fr-FR",
                                )}
                            </span>
                            {#if msg.sentAt}
                                <span class="text-[11px] text-green-600">
                                    envoyé {new Date(msg.sentAt).toLocaleString(
                                        "fr-FR",
                                    )}
                                </span>
                            {/if}
                        </div>
                    </div>
                {/each}
            </div>

            <!-- Pagination -->
            {#if totalPages > 1}
                <div
                    class="px-5 py-3 border-t border-warm-border flex items-center justify-center gap-2"
                >
                    <button
                        onclick={() => goToPage(page - 1)}
                        disabled={page <= 1}
                        class="px-3 py-1 text-xs border border-warm-border rounded-lg disabled:opacity-30 hover:bg-[#F5F3EE] transition-colors"
                    >
                        ←
                    </button>
                    <span class="text-xs text-warm-muted"
                        >{page} / {totalPages}</span
                    >
                    <button
                        onclick={() => goToPage(page + 1)}
                        disabled={page >= totalPages}
                        class="px-3 py-1 text-xs border border-warm-border rounded-lg disabled:opacity-30 hover:bg-[#F5F3EE] transition-colors"
                    >
                        →
                    </button>
                </div>
            {/if}
        {/if}
    </div>
</div>
