<script lang="ts">
    import { onMount } from "svelte";
    import {
        sendMessage,
        listMessages,
        listIncomingMessages,
        listSessions,
        sendScheduledMessage,
        broadcastMessage,
        listScheduledMessages,
        cancelScheduledMessage,
        listContacts,
    } from "$lib/api";
    import { addToast } from "$lib/stores";
    import {
        RefreshCw,
        Inbox,
        Send,
        Contact,
        Clock,
        Users,
        Calendar,
        Plus,
        User,
        Search,
    } from "lucide-svelte";
    import Pagination from "$lib/components/Pagination.svelte";
    import MessageList from "$lib/components/MessageList.svelte";
    import Drawer from "$lib/components/Drawer.svelte";

    let to = $state("");
    let text = $state("");
    let sending = $state(false);
    let messages = $state<any[]>([]);
    let loading = $state(true);
    let page = $state(1);
    let totalPages = $state(1);

    let sessions = $state<any[]>([]);
    let selectedSession = $state("");
    let tab = $state<"outgoing" | "incoming" | "scheduled">("outgoing");

    // Drawer composition
    let drawerOpen = $state(false);
    let composeMode = $state<"simple" | "broadcast">("simple");

    // Schedule
    let scheduledAt = $state("");
    let showSchedule = $state(false);

    // Broadcast
    let broadcastNumbers = $state("");

    // Inline contact search (within drawer, no second drawer)
    let allContacts = $state<any[]>([]);
    let contactSearch = $state("");
    let showContactSearch = $state(false);
    let contactLoadError = $state(false);

    onMount(async () => {
        await loadSessions();
        refresh();
    });

    async function loadSessions() {
        try {
            const res = await listSessions();
            sessions = res.sessions;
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
            if (tab === "scheduled") {
                const res = await listScheduledMessages(page);
                messages = res.messages;
                totalPages = res.totalPages;
            } else {
                const fn =
                    tab === "incoming" ? listIncomingMessages : listMessages;
                const res = await fn(page);
                messages = res.messages;
                totalPages = res.totalPages;
            }
        } catch (e: any) {
            addToast(e.message, "error");
        }
        loading = false;
    }

    function switchTab(t: "outgoing" | "incoming" | "scheduled") {
        tab = t;
        page = 1;
        refresh();
    }

    function openDrawer() {
        composeMode = "simple";
        to = "";
        text = "";
        broadcastNumbers = "";
        scheduledAt = "";
        showSchedule = false;
        showContactSearch = false;
        contactSearch = "";
        drawerOpen = true;
    }

    async function loadAllContacts() {
        contactLoadError = false;
        try {
            const res = await listContacts();
            allContacts = res.contacts;
        } catch {
            allContacts = [];
            contactLoadError = true;
        }
    }

    function toggleContactSearch() {
        if (allContacts.length === 0 && !contactLoadError) loadAllContacts();
        showContactSearch = !showContactSearch;
        if (showContactSearch) contactSearch = "";
    }

    let filteredContacts = $derived(
        contactSearch
            ? allContacts.filter(
                  (c) =>
                      c.name
                          .toLowerCase()
                          .includes(contactSearch.toLowerCase()) ||
                      c.phone.includes(contactSearch),
              )
            : allContacts,
    );

    function addContact(c: any) {
        if (composeMode === "broadcast") {
            broadcastNumbers = broadcastNumbers
                ? broadcastNumbers + "\n" + c.phone
                : c.phone;
        } else {
            to = c.phone;
        }
        showContactSearch = false;
        contactSearch = "";
    }

    function onBroadcastContactPick(name: string, phone: string) {
        broadcastNumbers = broadcastNumbers
            ? broadcastNumbers + "\n" + phone
            : phone;
    }

    async function handleSend() {
        const phone = to.replace(/[^0-9]/g, "");
        if (!phone || !text.trim()) {
            addToast("Numero et texte requis", "error");
            return;
        }
        sending = true;
        const sessionId = selectedSession || undefined;
        try {
            if (showSchedule && scheduledAt) {
                await sendScheduledMessage(
                    phone,
                    text.trim(),
                    new Date(scheduledAt).toISOString(),
                    undefined,
                    undefined,
                    sessionId,
                );
                addToast("Message programme", "success");
            } else {
                await sendMessage(
                    phone,
                    text.trim(),
                    undefined,
                    undefined,
                    sessionId,
                );
                addToast("Message mis en file d'attente", "success");
            }
            text = "";
            to = "";
            scheduledAt = "";
            showSchedule = false;
            broadcastNumbers = "";
            drawerOpen = false;
            await refresh();
        } catch (e: any) {
            addToast(e.message, "error");
        }
        sending = false;
    }

    async function handleBroadcast() {
        const numbers = broadcastNumbers
            .split("\n")
            .map((n) => n.trim().replace(/[^0-9]/g, ""))
            .filter(Boolean);
        if (numbers.length === 0 || !text.trim()) {
            addToast("Ajoutez au moins un numero et un texte", "error");
            return;
        }
        sending = true;
        const sessionId = selectedSession || undefined;
        try {
            const scheduledIso =
                showSchedule && scheduledAt
                    ? new Date(scheduledAt).toISOString()
                    : undefined;
            await broadcastMessage(
                numbers,
                text.trim(),
                scheduledIso,
                undefined,
                undefined,
                sessionId,
            );
            addToast(
                `Diffusion envoyee a ${numbers.length} destinataire(s)`,
                "success",
            );
            text = "";
            broadcastNumbers = "";
            scheduledAt = "";
            showSchedule = false;
            drawerOpen = false;
            await refresh();
        } catch (e: any) {
            addToast(e.message, "error");
        }
        sending = false;
    }

    async function handleCancel(id: string) {
        try {
            await cancelScheduledMessage(id);
            addToast("Message programme annule", "info");
            await refresh();
        } catch (e: any) {
            addToast(e.message, "error");
        }
    }

    function goToPage(p: number) {
        page = p;
        refresh();
    }

    function minDateTime(): string {
        const now = new Date();
        now.setMinutes(now.getMinutes() + 5);
        return now.toISOString().slice(0, 16);
    }
</script>

<div class="w-full">
    <div class="flex items-center justify-between mb-6">
        <div>
            <h2 class="text-lg font-semibold text-warm-text">Messages</h2>
            <p class="text-sm text-warm-muted mt-0.5">
                Consultez l'historique et composez de nouveaux messages
            </p>
        </div>
        <button
            onclick={openDrawer}
            class="flex items-center gap-2 px-4 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage transition-colors"
        >
            <Plus class="w-4 h-4" />
            Nouveau message
        </button>
    </div>

    <!-- Drawer: composition unique -->
    <Drawer
        open={drawerOpen}
        title="Nouveau message"
        onClose={() => (drawerOpen = false)}
    >
        <div class="space-y-4">
            <!-- Session -->
            <div>
                <label
                    for="session-drawer"
                    class="block text-xs text-warm-muted mb-1.5">Session</label
                >
                <select
                    id="session-drawer"
                    bind:value={selectedSession}
                    class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                >
                    <option value="">Auto (premiere connectee)</option>
                    {#each sessions as s}
                        <option
                            value={s.sessionId}
                            disabled={s.status !== "connected"}
                        >
                            {s.sessionId} ({s.status === "connected"
                                ? "OK"
                                : s.status === "connecting"
                                  ? "..."
                                  : "X"})
                        </option>
                    {/each}
                </select>
            </div>

            <!-- Mode: Simple / Diffusion -->
            <div>
                <label class="block text-xs text-warm-muted mb-2"
                    >Type d'envoi</label
                >
                <div class="flex gap-2">
                    <button
                        onclick={() => {
                            composeMode = "simple";
                            broadcastNumbers = "";
                        }}
                        class="flex-1 px-3 py-2 text-xs font-medium rounded-lg border transition-colors {composeMode ===
                        'simple'
                            ? 'bg-forest text-white border-forest'
                            : 'border-warm-border text-warm-muted hover:text-warm-text'}"
                    >
                        <Send class="w-3 h-3 inline mr-1" />
                        Simple
                    </button>
                    <button
                        onclick={() => {
                            composeMode = "broadcast";
                            if (!broadcastNumbers) broadcastNumbers = to;
                        }}
                        class="flex-1 px-3 py-2 text-xs font-medium rounded-lg border transition-colors {composeMode ===
                        'broadcast'
                            ? 'bg-forest text-white border-forest'
                            : 'border-warm-border text-warm-muted hover:text-warm-text'}"
                    >
                        <Users class="w-3 h-3 inline mr-1" />
                        Diffusion
                    </button>
                </div>
            </div>

            <!-- Destinataire -->
            {#if composeMode === "simple"}
                <div>
                    <label class="block text-xs text-warm-muted mb-1.5"
                        >Destinataire</label
                    >
                    <div class="flex gap-2">
                        <input
                            type="tel"
                            bind:value={to}
                            placeholder="22890123456"
                            class="flex-1 px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                        />
                        <button
                            onclick={toggleContactSearch}
                            class="flex items-center gap-1.5 px-3 py-2 text-xs text-warm-muted border border-warm-border rounded-lg hover:bg-[#F5F3EE] transition-colors shrink-0"
                            title="Parcourir les contacts"
                        >
                            <User class="w-3.5 h-3.5" />
                            <span class="hidden sm:inline">Carnet</span>
                        </button>
                    </div>
                </div>
            {:else}
                <div>
                    <label class="block text-xs text-warm-muted mb-1.5"
                        >Destinataires (un par ligne)</label
                    >
                    <textarea
                        bind:value={broadcastNumbers}
                        placeholder="22890123456&#10;22898765432"
                        rows="4"
                        class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white resize-none font-mono"
                    ></textarea>
                    <button
                        onclick={toggleContactSearch}
                        class="mt-2 flex items-center gap-1.5 px-3 py-1.5 text-xs text-warm-muted border border-warm-border rounded-lg hover:bg-[#F5F3EE] transition-colors"
                    >
                        <Contact class="w-3 h-3" />
                        Ajouter depuis le carnet
                    </button>
                </div>
            {/if}

            <!-- Contact search inline (no second drawer) -->
            {#if showContactSearch}
                <div class="bg-[#F5F3EE] rounded-lg p-3 space-y-2">
                    <div class="relative">
                        <Search
                            class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-warm-muted pointer-events-none"
                        />
                        <input
                            type="text"
                            bind:value={contactSearch}
                            placeholder="Chercher un contact..."
                            class="w-full pl-9 pr-3 py-2 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                        />
                    </div>
                    {#if filteredContacts.length === 0}
                        <p class="text-xs text-warm-muted text-center py-4">
                            {contactSearch
                                ? "Aucun contact trouve"
                                : "Aucun contact enregistre"}
                        </p>
                    {:else}
                        <div class="max-h-40 overflow-y-auto space-y-1">
                            {#each filteredContacts as c}
                                <button
                                    onclick={() => addContact(c)}
                                    class="w-full flex items-center gap-2 px-2 py-2 text-sm text-left hover:bg-white rounded-lg transition-colors"
                                >
                                    <div
                                        class="w-7 h-7 rounded-full bg-sage/20 flex items-center justify-center shrink-0"
                                    >
                                        <User class="w-3.5 h-3.5 text-sage" />
                                    </div>
                                    <div class="min-w-0 flex-1">
                                        <p
                                            class="text-xs font-medium text-warm-text truncate"
                                        >
                                            {c.name}
                                        </p>
                                        <p class="text-[11px] text-warm-muted">
                                            +{c.phone}
                                        </p>
                                    </div>
                                </button>
                            {/each}
                        </div>
                    {/if}
                </div>
            {/if}

            <!-- Texte du message -->
            <div>
                <label
                    for="content"
                    class="block text-xs text-warm-muted mb-1.5">Message</label
                >
                <textarea
                    name="content"
                    bind:value={text}
                    placeholder="Votre message..."
                    rows="4"
                    class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white resize-none"
                ></textarea>
            </div>

            <!-- Programmation -->
            <div>
                <label
                    class="flex items-center gap-2 text-sm text-warm-text cursor-pointer"
                >
                    <input
                        type="checkbox"
                        bind:checked={showSchedule}
                        class="rounded border-warm-border text-sage focus:ring-sage/30"
                    />
                    <Clock class="w-3.5 h-3.5 text-warm-muted" />
                    Programmer l'envoi
                </label>
                {#if showSchedule}
                    <div class="mt-2 flex items-center gap-2">
                        <Calendar class="w-4 h-4 text-warm-muted shrink-0" />
                        <input
                            type="datetime-local"
                            bind:value={scheduledAt}
                            min={minDateTime()}
                            class="flex-1 px-3.5 py-2 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                        />
                    </div>
                {/if}
            </div>

            <!-- Bouton d'envoi -->
            <button
                onclick={composeMode === "broadcast"
                    ? handleBroadcast
                    : handleSend}
                disabled={sending ||
                    !text.trim() ||
                    (composeMode === "broadcast" && !broadcastNumbers.trim()) ||
                    (composeMode !== "broadcast" && !to.trim())}
                class="w-full px-5 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
                {sending
                    ? "Envoi en cours..."
                    : composeMode === "broadcast"
                      ? "Diffuser le message"
                      : showSchedule
                        ? "Programmer"
                        : "Envoyer"}
            </button>
        </div>
    </Drawer>

    <!-- Message history (primary content) -->
    <div class="bg-white rounded-xl border border-warm-border">
        <div
            class="px-5 py-3 border-b border-warm-border flex items-center justify-between"
        >
            <div class="flex items-center gap-1">
                <button
                    onclick={() => switchTab("outgoing")}
                    class="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors {tab ===
                    'outgoing'
                        ? 'bg-forest text-white'
                        : 'text-warm-muted hover:text-warm-text'}"
                    ><Send class="w-3 h-3 inline mr-1" />Envoyes</button
                >
                <button
                    onclick={() => switchTab("incoming")}
                    class="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors {tab ===
                    'incoming'
                        ? 'bg-forest text-white'
                        : 'text-warm-muted hover:text-warm-text'}"
                    ><Inbox class="w-3 h-3 inline mr-1" />Recus</button
                >
                <button
                    onclick={() => switchTab("scheduled")}
                    class="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors {tab ===
                    'scheduled'
                        ? 'bg-forest text-white'
                        : 'text-warm-muted hover:text-warm-text'}"
                    ><Clock class="w-3 h-3 inline mr-1" />Programmes</button
                >
            </div>
            <button
                onclick={refresh}
                class="text-xs text-warm-muted hover:text-warm-text"
            >
                <RefreshCw class="w-3.5 h-3.5 inline" />
            </button>
        </div>

        {#if tab === "scheduled"}
            <div class="divide-y divide-warm-border">
                {#if loading}
                    <div class="p-8 text-center text-sm text-warm-muted">
                        Chargement...
                    </div>
                {:else if messages.length === 0}
                    <div class="p-8 text-center text-sm text-warm-muted">
                        Aucun message programme
                    </div>
                {:else}
                    {#each messages as m}
                        <div
                            class="px-5 py-3.5 flex items-center justify-between"
                        >
                            <div class="min-w-0 flex-1">
                                <p class="text-sm text-warm-text truncate">
                                    {m.body}
                                </p>
                                <p class="text-xs text-warm-muted mt-0.5">
                                    Vers +{m.to}
                                    {#if m.scheduledAt}&middot; {new Date(
                                            m.scheduledAt,
                                        ).toLocaleString("fr-FR")}{/if}
                                    {#if m.broadcastId}&middot; Diffusion{/if}
                                </p>
                            </div>
                            <button
                                onclick={() => handleCancel(m.id)}
                                class="flex items-center gap-1 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0 ml-3"
                                ><X class="w-3 h-3" />Annuler</button
                            >
                        </div>
                    {/each}
                {/if}
            </div>
            <Pagination {page} {totalPages} onPageChange={goToPage} />
        {:else}
            <MessageList
                {messages}
                {loading}
                emptyText={tab === "incoming"
                    ? "Aucun message recu"
                    : "Aucun message envoye"}
            />
            <Pagination {page} {totalPages} onPageChange={goToPage} />
        {/if}
    </div>
</div>
