<script lang="ts">
    import { tick } from "svelte";
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { page } from "$app/state";
    import { AlertCircle, ArrowLeft, Check, CheckCheck, Clock, Inbox, MapPin, MousePointerClick, Paperclip, Search, Send, UserPlus } from "lucide-svelte";
    import { api } from "$lib/api";
    import { live, toast, toastError } from "$lib/stores.svelte";
    import { dayLabel, messagePreview, phone, relative, time } from "$lib/format";
    import type { Conversation, Message } from "$lib/types";
    import Avatar from "$lib/components/Avatar.svelte";
    import EmptyState from "$lib/components/EmptyState.svelte";
    import MediaPreview from "$lib/components/MediaPreview.svelte";

    let conversations = $state<Conversation[] | null>(null);
    let q = $state("");
    let selected = $state<string | null>(page.url.searchParams.get("chat"));
    let thread = $state<Message[]>([]);
    let hasMore = $state(false);
    let loadingThread = $state(false);
    let reply = $state("");
    let sending = $state(false);
    let scroller = $state<HTMLDivElement>();

    const current = $derived(conversations?.find((c) => c.chatId === selected));
    const title = $derived(current?.name ?? (selected ? phone(selected) : ""));

    async function loadConversations() {
        try {
            conversations = (await api.conversations.list(q || undefined)).conversations;
        } catch (e) {
            toastError(e);
        }
    }

    async function loadThread(chatId: string, scroll = true) {
        loadingThread = true;
        try {
            const res = await api.conversations.thread(chatId);
            thread = res.messages;
            hasMore = res.hasMore;
            if (scroll) {
                await tick();
                scroller?.scrollTo({ top: scroller.scrollHeight });
            }
        } catch (e) {
            toastError(e);
        }
        loadingThread = false;
    }

    async function loadOlder() {
        if (!selected || !thread.length) return;
        const height = scroller?.scrollHeight ?? 0;
        const res = await api.conversations.thread(selected, thread[0].createdAt);
        thread = [...res.messages, ...thread];
        hasMore = res.hasMore;
        await tick();
        if (scroller) scroller.scrollTop = scroller.scrollHeight - height;
    }

    let searchTimer: ReturnType<typeof setTimeout>;
    $effect(() => {
        void q;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(loadConversations, 250);
    });

    $effect(() => {
        if (selected) loadThread(selected);
    });

    // Temps reel : nouveaux messages et changements de statut
    $effect(() =>
        live.on(async (e) => {
            if (!e.event.startsWith("message.")) return;
            const m = e.data as Message;
            if (m.chatId === selected) {
                const i = thread.findIndex((x) => x.id === m.id);
                if (i >= 0) thread[i] = m;
                else {
                    const atBottom = !scroller || scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80;
                    thread.push(m);
                    if (atBottom) {
                        await tick();
                        scroller?.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
                    }
                }
            }
            loadConversations();
        }),
    );

    function open(chatId: string) {
        selected = chatId;
        goto(`${base}/inbox?chat=${encodeURIComponent(chatId)}`, { replaceState: true, keepFocus: true, noScroll: true });
    }

    async function send(e?: SubmitEvent) {
        e?.preventDefault();
        if (!selected || !reply.trim()) return;
        sending = true;
        try {
            const { message } = await api.messages.send({ to: selected, text: reply.trim() });
            reply = "";
            if (!thread.some((m) => m.id === message.id)) thread.push(message);
            await tick();
            scroller?.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
        } catch (err) {
            toastError(err);
        }
        sending = false;
    }

    async function attach(ev: Event) {
        const file = (ev.target as HTMLInputElement).files?.[0];
        if (!file || !selected) return;
        try {
            const { media } = await api.media.upload(file);
            const type = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : file.type.startsWith("audio/") ? "audio" : "document";
            await api.messages.send({ to: selected, type, text: reply.trim() || undefined, media: { mediaId: media.id, fileName: media.fileName ?? undefined } });
            reply = "";
        } catch (err) {
            toastError(err);
        }
        (ev.target as HTMLInputElement).value = "";
    }

    async function saveContact() {
        if (!selected) return;
        const name = prompt("Nom du contact", current?.pushName ?? "");
        if (!name?.trim()) return;
        await api.contacts.save({ name: name.trim(), phone: selected }).then(() => { toast("Contact enregistré", "success"); loadConversations(); }).catch(toastError);
    }

    function onKey(e: KeyboardEvent) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    }

    // Regroupe le fil par jour
    const grouped = $derived.by(() => {
        const groups: Array<{ day: string; items: Message[] }> = [];
        for (const m of thread) {
            const day = dayLabel(m.createdAt);
            if (groups.at(-1)?.day !== day) groups.push({ day, items: [] });
            groups.at(-1)!.items.push(m);
        }
        return groups;
    });
</script>

<div class="h-full flex">
    <!-- Liste des conversations -->
    <aside class="w-full md:w-80 lg:w-96 border-r border-warm-border bg-surface flex flex-col {selected ? 'hidden md:flex' : 'flex'}">
        <div class="p-3 border-b border-warm-border">
            <div class="relative">
                <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-warm-muted" />
                <input class="input pl-9" placeholder="Rechercher un nom ou un numéro" bind:value={q} />
            </div>
        </div>
        <div class="flex-1 overflow-y-auto">
            {#if conversations === null}
                <p class="text-sm text-warm-muted p-6 text-center">Chargement…</p>
            {:else if conversations.length === 0}
                <EmptyState icon={Inbox} title={q ? "Aucun résultat" : "Aucune conversation"} text={q ? "" : "Les messages reçus et envoyés apparaîtront ici."} />
            {:else}
                {#each conversations as c (c.chatId)}
                    <button
                        class="w-full text-left flex items-center gap-3 px-4 py-3 border-b border-warm-border/60 hover:bg-subtle transition-colors {selected === c.chatId ? 'bg-moss-light/50' : ''}"
                        onclick={() => open(c.chatId)}
                    >
                        <Avatar name={c.name ?? c.chatId} group={c.isGroup} />
                        <div class="min-w-0 flex-1">
                            <div class="flex items-baseline justify-between gap-2">
                                <p class="text-sm font-medium truncate">{c.name ?? phone(c.chatId)}</p>
                                <span class="text-[11px] text-warm-muted shrink-0">{relative(c.lastMessage.createdAt)}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <p class="text-xs text-warm-muted truncate flex-1">
                                    {c.lastMessage.direction === "outgoing" ? "Vous : " : ""}{messagePreview(c.lastMessage)}
                                </p>
                                {#if c.unanswered > 0}
                                    <span class="text-[10px] min-w-5 h-5 px-1.5 rounded-full bg-forest text-on-forest flex items-center justify-center font-semibold">{c.unanswered}</span>
                                {/if}
                            </div>
                        </div>
                    </button>
                {/each}
            {/if}
        </div>
    </aside>

    <!-- Fil de discussion -->
    <section class="flex-1 flex flex-col min-w-0 {selected ? 'flex' : 'hidden md:flex'}">
        {#if !selected}
            <div class="flex-1 flex items-center justify-center">
                <EmptyState icon={Inbox} title="Sélectionnez une conversation" text="Répondez directement à vos clients depuis le dashboard." />
            </div>
        {:else}
            <header class="h-14 px-4 border-b border-warm-border bg-surface flex items-center gap-3 shrink-0">
                <button class="icon-btn md:hidden" onclick={() => (selected = null)} aria-label="Retour"><ArrowLeft class="w-4 h-4" /></button>
                <Avatar name={title} group={selected.endsWith("@g.us")} size="w-8 h-8" />
                <div class="min-w-0 flex-1">
                    <p class="text-sm font-medium truncate">{title}</p>
                    <p class="text-xs text-warm-muted truncate">{selected.endsWith("@g.us") ? selected : `+${selected}`}</p>
                </div>
                {#if !current?.contactName && !selected.endsWith("@g.us")}
                    <button class="btn-ghost btn-sm" onclick={saveContact}><UserPlus class="w-3.5 h-3.5" />Enregistrer</button>
                {/if}
            </header>

            <div bind:this={scroller} class="flex-1 overflow-y-auto px-4 py-4 space-y-1 bg-cream">
                {#if hasMore}
                    <div class="text-center mb-2"><button class="btn-ghost btn-sm" onclick={loadOlder}>Messages plus anciens</button></div>
                {/if}
                {#if loadingThread && thread.length === 0}
                    <p class="text-sm text-warm-muted text-center py-10">Chargement…</p>
                {/if}
                {#each grouped as g (g.day)}
                    <div class="text-center my-3"><span class="text-[11px] px-2.5 py-1 rounded-full bg-surface border border-warm-border text-warm-muted">{g.day}</span></div>
                    {#each g.items as m (m.id)}
                        {@const out = m.direction === "outgoing"}
                        <div class="flex {out ? 'justify-end' : 'justify-start'}">
                            <div class="max-w-[75%] rounded-2xl px-3.5 py-2 shadow-sm {out ? 'bg-moss-light rounded-br-md' : 'bg-surface border border-warm-border rounded-bl-md'}">
                                {#if m.participant && !out}<p class="text-[11px] font-medium text-forest mb-0.5">{m.pushName ?? m.participant}</p>{/if}
                                {#if m.media}<div class="mb-1.5"><MediaPreview media={m.media} /></div>{/if}
                                {#if m.type === "location" && m.payload}
                                    <a class="flex items-center gap-1.5 text-sm text-info hover:underline" target="_blank" rel="noreferrer"
                                        href="https://maps.google.com/?q={m.payload.latitude},{m.payload.longitude}">
                                        <MapPin class="w-4 h-4" />{m.payload.name ?? "Voir la position"}
                                    </a>
                                {:else if m.type === "interactive_reply"}
                                    <p class="text-sm flex items-center gap-1.5"><MousePointerClick class="w-3.5 h-3.5 text-warm-muted" />{m.body}</p>
                                {:else if m.body}
                                    <p class="text-sm whitespace-pre-wrap break-words">{m.body}</p>
                                {:else if !m.media}
                                    <p class="text-sm italic text-warm-muted">{messagePreview(m)}</p>
                                {/if}
                                {#if m.type === "interactive" && m.payload?.buttons}
                                    <div class="mt-2 flex flex-wrap gap-1">
                                        {#each m.payload.buttons as b}<span class="text-xs px-2 py-1 rounded-md border border-sage/50 text-forest">{b.text}</span>{/each}
                                    </div>
                                {/if}
                                <div class="flex items-center justify-end gap-1 mt-0.5 text-[10px] text-warm-muted">
                                    {time(m.createdAt)}
                                    {#if out}
                                        {#if m.status === "read"}<CheckCheck class="w-3.5 h-3.5 text-info" />
                                        {:else if m.status === "delivered"}<CheckCheck class="w-3.5 h-3.5" />
                                        {:else if m.status === "sent"}<Check class="w-3.5 h-3.5" />
                                        {:else if m.status === "failed"}<span title={m.error ?? ""}><AlertCircle class="w-3.5 h-3.5 text-danger" /></span>
                                        {:else}<Clock class="w-3 h-3" />{/if}
                                    {/if}
                                </div>
                            </div>
                        </div>
                    {/each}
                {/each}
            </div>

            <form class="p-3 border-t border-warm-border bg-surface flex items-end gap-2" onsubmit={send}>
                <label class="icon-btn cursor-pointer p-2.5" title="Joindre un fichier">
                    <Paperclip class="w-4 h-4" />
                    <input type="file" class="hidden" onchange={attach} />
                </label>
                <textarea
                    class="input resize-none max-h-32"
                    rows="1"
                    placeholder="Écrire un message… (Entrée pour envoyer, Maj+Entrée pour un saut de ligne)"
                    bind:value={reply}
                    onkeydown={onKey}
                ></textarea>
                <button class="btn-primary p-2.5" type="submit" disabled={!reply.trim() || sending} aria-label="Envoyer"><Send class="w-4 h-4" /></button>
            </form>
        {/if}
    </section>
</div>
