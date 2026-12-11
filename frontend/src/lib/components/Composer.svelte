<script lang="ts">
    /** Formulaire d'envoi : message simple ou diffusion, texte / media / localisation / boutons, programmation. */
    import { onMount } from "svelte";
    import { Clock, FileUp, Link2, MapPin, MousePointerClick, Plus, Send, Tag, Trash2, Type, X } from "lucide-svelte";
    import { api, type SendInput } from "$lib/api";
    import { toast, toastError } from "$lib/stores.svelte";
    import { bytes, toLocalInput } from "$lib/format";
    import type { ButtonDef, Contact, Media, Session } from "$lib/types";

    let {
        mode = "single",
        to: initialTo = "",
        onSent,
    }: { mode?: "single" | "broadcast"; to?: string; onSent?: () => void } = $props();

    type Kind = "text" | "media" | "location" | "buttons";
    let kind = $state<Kind>("text");
    // svelte-ignore state_referenced_locally
    let to = $state(initialTo);
    let numbers = $state("");
    let selectedTags = $state<string[]>([]);
    let text = $state("");
    let footer = $state("");
    let sessionId = $state("");
    let scheduleOn = $state(false);
    let scheduledAt = $state(toLocalInput(new Date(Date.now() + 3600_000)));

    // media
    let mediaSource = $state<"file" | "url">("file");
    let mediaType = $state<"image" | "video" | "audio" | "document">("image");
    let uploaded = $state<Media | null>(null);
    let uploading = $state(false);
    let mediaUrl = $state("");
    let ptt = $state(false);

    // localisation
    let lat = $state("");
    let lng = $state("");
    let placeName = $state("");

    // boutons
    let buttons = $state<ButtonDef[]>([{ id: "oui", text: "Oui" }]);

    let sessions = $state<Session[]>([]);
    let tags = $state<Array<{ tag: string; count: number }>>([]);
    let suggestions = $state<Contact[]>([]);
    let sending = $state(false);

    onMount(async () => {
        const [s, t] = await Promise.all([api.sessions.list().catch(() => ({ sessions: [] })), api.contacts.tags().catch(() => ({ tags: [] }))]);
        sessions = s.sessions;
        tags = t.tags;
    });

    const connected = $derived(sessions.filter((s) => s.status === "connected"));
    const recipientsCount = $derived(
        numbers.split(/[\s,;]+/).filter((n) => n.replace(/\D/g, "").length >= 7).length +
            tags.filter((t) => selectedTags.includes(t.tag)).reduce((n, t) => n + t.count, 0),
    );

    let searchTimer: ReturnType<typeof setTimeout>;
    function searchContacts(q: string) {
        clearTimeout(searchTimer);
        if (q.length < 2 || /^\+?\d[\d\s]*$/.test(q)) return (suggestions = []);
        searchTimer = setTimeout(async () => {
            suggestions = (await api.contacts.list({ q, limit: 6 }).catch(() => ({ contacts: [] }))).contacts;
        }, 200);
    }

    async function onFile(e: Event) {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;
        uploading = true;
        try {
            uploaded = (await api.media.upload(file)).media;
            mediaType = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : file.type.startsWith("audio/") ? "audio" : "document";
        } catch (err) {
            toastError(err);
        }
        uploading = false;
    }

    function content(): Omit<SendInput, "to"> {
        const base: Omit<SendInput, "to"> = {
            sessionId: sessionId || undefined,
            scheduledAt: scheduleOn ? new Date(scheduledAt).toISOString() : undefined,
        };
        switch (kind) {
            case "media":
                return {
                    ...base,
                    type: mediaType,
                    text: text || undefined,
                    media: mediaSource === "file" ? { mediaId: uploaded?.id, fileName: uploaded?.fileName ?? undefined, ptt } : { url: mediaUrl, ptt },
                };
            case "location":
                return { ...base, type: "location", location: { latitude: Number(lat), longitude: Number(lng), name: placeName || undefined } };
            case "buttons":
                return { ...base, text, footer: footer || undefined, buttons: buttons.filter((b) => b.text.trim()) };
            default:
                return { ...base, text };
        }
    }

    const valid = $derived.by(() => {
        if (mode === "single" ? !to.trim() : recipientsCount === 0) return false;
        if (kind === "text" || kind === "buttons") return !!text.trim();
        if (kind === "media") return mediaSource === "file" ? !!uploaded : /^https?:\/\//.test(mediaUrl);
        if (kind === "location") return lat !== "" && lng !== "" && !isNaN(Number(lat)) && !isNaN(Number(lng));
        return false;
    });

    async function submit() {
        sending = true;
        try {
            if (mode === "single") {
                const res = await api.messages.send({ to, ...content() });
                toast(res.message.status === "scheduled" ? "Message programmé" : "Message envoyé dans la file", "success");
            } else {
                const res = await api.messages.broadcast({ ...content(), to: numbers.split(/[\s,;]+/).filter(Boolean), tags: selectedTags });
                toast(`Diffusion lancée : ${res.total} destinataire(s)`, "success");
                if (res.invalid.length) toast(`Numéros ignorés : ${res.invalid.join(", ")}`, "error");
            }
            text = "";
            uploaded = null;
            onSent?.();
        } catch (err) {
            toastError(err);
        }
        sending = false;
    }

    const kinds: Array<{ id: Kind; label: string; icon: any }> = [
        { id: "text", label: "Texte", icon: Type },
        { id: "media", label: "Média", icon: FileUp },
        { id: "location", label: "Lieu", icon: MapPin },
        { id: "buttons", label: "Boutons", icon: MousePointerClick },
    ];
</script>

<form class="space-y-5" onsubmit={(e) => { e.preventDefault(); if (valid) submit(); }}>
    <!-- Destinataires -->
    {#if mode === "single"}
        <div class="relative">
            <label class="label" for="to">Destinataire</label>
            <input id="to" class="input" placeholder="22890123456 ou nom d'un contact" bind:value={to} oninput={() => searchContacts(to)} autocomplete="off" />
            {#if suggestions.length}
                <div class="absolute z-10 mt-1 w-full card shadow-lg py-1">
                    {#each suggestions as c}
                        <button type="button" class="w-full text-left px-3 py-2 text-sm hover:bg-subtle flex justify-between"
                            onclick={() => { to = c.phone; suggestions = []; }}>
                            <span>{c.name}</span><span class="text-warm-muted text-xs">+{c.phone}</span>
                        </button>
                    {/each}
                </div>
            {/if}
        </div>
    {:else}
        <div>
            <label class="label" for="numbers">Numéros (séparés par virgule, espace ou retour à la ligne)</label>
            <textarea id="numbers" class="input font-mono text-xs" rows="3" bind:value={numbers} placeholder="22890000001, 22890000002"></textarea>
        </div>
        {#if tags.length}
            <div>
                <p class="label flex items-center gap-1"><Tag class="w-3 h-3" /> Ou des groupes de contacts (tags)</p>
                <div class="flex flex-wrap gap-1.5">
                    {#each tags as t}
                        {@const on = selectedTags.includes(t.tag)}
                        <button type="button" class="px-2.5 py-1 rounded-full text-xs border transition-colors {on ? 'bg-moss-light border-sage text-forest' : 'border-warm-border text-warm-muted hover:bg-subtle'}"
                            onclick={() => (selectedTags = on ? selectedTags.filter((x) => x !== t.tag) : [...selectedTags, t.tag])}>
                            {t.tag} <span class="opacity-60">{t.count}</span>
                        </button>
                    {/each}
                </div>
            </div>
        {/if}
        <p class="text-xs text-warm-muted">≈ {recipientsCount} destinataire(s). Variables disponibles : <code class="kbd">{"{{name}}"}</code> <code class="kbd">{"{{phone}}"}</code></p>
    {/if}

    <!-- Type de contenu -->
    <div class="flex gap-1 p-1 bg-subtle rounded-lg">
        {#each kinds as k}
            <button type="button" class="tab flex-1 flex items-center justify-center gap-1.5 {kind === k.id ? 'tab-active' : ''}" onclick={() => (kind = k.id)}>
                <k.icon class="w-3.5 h-3.5" />{k.label}
            </button>
        {/each}
    </div>

    {#if kind === "media"}
        <div class="space-y-3">
            <div class="flex gap-2 text-xs">
                <button type="button" class="btn-sm {mediaSource === 'file' ? 'btn-secondary' : 'btn-ghost'}" onclick={() => (mediaSource = "file")}><FileUp class="w-3.5 h-3.5" />Fichier</button>
                <button type="button" class="btn-sm {mediaSource === 'url' ? 'btn-secondary' : 'btn-ghost'}" onclick={() => (mediaSource = "url")}><Link2 class="w-3.5 h-3.5" />URL</button>
            </div>
            {#if mediaSource === "file"}
                {#if uploaded}
                    <div class="flex items-center justify-between card px-3 py-2 text-sm">
                        <span class="truncate">{uploaded.fileName ?? uploaded.id} <span class="text-warm-muted text-xs">{bytes(uploaded.size)}</span></span>
                        <button type="button" class="icon-btn" onclick={() => (uploaded = null)} aria-label="Retirer"><X class="w-4 h-4" /></button>
                    </div>
                {:else}
                    <label class="flex flex-col items-center justify-center gap-1 border-2 border-dashed border-warm-border rounded-lg py-6 text-sm text-warm-muted cursor-pointer hover:border-sage hover:bg-subtle/50">
                        <FileUp class="w-5 h-5" />
                        {uploading ? "Envoi du fichier…" : "Choisir un fichier (max 16 Mo)"}
                        <input type="file" class="hidden" onchange={onFile} disabled={uploading} />
                    </label>
                {/if}
            {:else}
                <input class="input" placeholder="https://exemple.com/photo.jpg" bind:value={mediaUrl} />
            {/if}
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="label" for="mtype">Envoyer comme</label>
                    <select id="mtype" class="input" bind:value={mediaType}>
                        <option value="image">Image</option><option value="video">Vidéo</option>
                        <option value="audio">Audio</option><option value="document">Document</option>
                    </select>
                </div>
                {#if mediaType === "audio"}
                    <label class="flex items-center gap-2 text-sm mt-6"><input type="checkbox" bind:checked={ptt} /> Note vocale</label>
                {/if}
            </div>
        </div>
    {/if}

    {#if kind === "location"}
        <div class="grid grid-cols-2 gap-3">
            <div><label class="label" for="lat">Latitude</label><input id="lat" class="input" bind:value={lat} placeholder="6.1319" /></div>
            <div><label class="label" for="lng">Longitude</label><input id="lng" class="input" bind:value={lng} placeholder="1.2228" /></div>
            <div class="col-span-2"><label class="label" for="place">Nom du lieu (optionnel)</label><input id="place" class="input" bind:value={placeName} /></div>
        </div>
    {/if}

    {#if kind !== "location"}
        <div>
            <label class="label" for="text">{kind === "media" ? "Légende (optionnelle)" : "Message"}</label>
            <textarea id="text" class="input" rows="4" bind:value={text} placeholder="Votre message…" maxlength="4096"></textarea>
            <p class="text-[11px] text-warm-muted text-right mt-1">{text.length} / 4096</p>
        </div>
    {/if}

    {#if kind === "buttons"}
        <div class="space-y-2">
            <p class="label">Boutons (WhatsApp peut les afficher en texte selon l'appareil)</p>
            {#each buttons as b, i}
                <div class="flex gap-2">
                    <select class="input w-32" bind:value={b.type}>
                        <option value={undefined}>Réponse</option><option value="cta_url">Lien</option>
                        <option value="cta_call">Appel</option><option value="cta_copy">Copier</option>
                    </select>
                    <input class="input" placeholder="Libellé" bind:value={b.text} maxlength="25" />
                    {#if b.type === "cta_url"}<input class="input" placeholder="https://…" bind:value={b.url} />
                    {:else if b.type === "cta_call"}<input class="input" placeholder="+228…" bind:value={b.phoneNumber} />
                    {:else if b.type === "cta_copy"}<input class="input" placeholder="Code" bind:value={b.copyCode} />
                    {:else}<input class="input w-28" placeholder="id" bind:value={b.id} />{/if}
                    <button type="button" class="icon-btn" onclick={() => buttons.splice(i, 1)} aria-label="Supprimer"><Trash2 class="w-4 h-4" /></button>
                </div>
            {/each}
            {#if buttons.length < 3}
                <button type="button" class="btn-ghost btn-sm" onclick={() => buttons.push({ text: "", id: `btn${buttons.length + 1}` })}><Plus class="w-3.5 h-3.5" />Ajouter un bouton</button>
            {/if}
            <input class="input" placeholder="Pied de message (optionnel)" bind:value={footer} maxlength="60" />
        </div>
    {/if}

    <!-- Options -->
    <div class="grid grid-cols-2 gap-3">
        <div>
            <label class="label" for="session">Envoyer depuis</label>
            <select id="session" class="input" bind:value={sessionId}>
                <option value="">Automatique{connected.length ? "" : " (aucune connectée)"}</option>
                {#each sessions as s}
                    <option value={s.id} disabled={s.status !== "connected" && !scheduleOn}>{s.name}{s.phoneNumber ? ` (+${s.phoneNumber})` : ""}{s.status !== "connected" ? " — hors ligne" : ""}</option>
                {/each}
            </select>
        </div>
        <div>
            <label class="label flex items-center gap-2" for="when">
                <input type="checkbox" bind:checked={scheduleOn} /> <Clock class="w-3 h-3" /> Programmer
            </label>
            <input id="when" type="datetime-local" class="input" bind:value={scheduledAt} disabled={!scheduleOn} min={toLocalInput(new Date())} />
        </div>
    </div>

    {#if connected.length === 0 && !scheduleOn}
        <p class="text-xs text-warn bg-warn-soft rounded-lg px-3 py-2">Aucune session connectée : connectez un WhatsApp dans « Sessions » ou programmez l'envoi.</p>
    {/if}

    <button type="submit" class="btn-primary w-full" disabled={!valid || sending}>
        <Send class="w-4 h-4" />
        {sending ? "Envoi…" : scheduleOn ? "Programmer" : mode === "broadcast" ? `Diffuser à ${recipientsCount} destinataire(s)` : "Envoyer"}
    </button>
</form>
