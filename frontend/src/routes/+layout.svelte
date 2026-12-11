<script lang="ts">
    import "../app.css";
    import { onMount, type Snippet } from "svelte";
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { page } from "$app/state";
    import {
        BookOpen,
        Building2,
        Contact,
        Inbox,
        Key,
        LayoutDashboard,
        LogOut,
        Menu,
        MessageCircle,
        MessageSquare,
        Moon,
        PanelLeft,
        PanelLeftClose,
        Settings,
        Smartphone,
        Sun,
        Webhook,
    } from "lucide-svelte";
    import { api } from "$lib/api";
    import { auth, live, theme, toast, toasts } from "$lib/stores.svelte";
    import ConfirmDialog from "$lib/components/ConfirmDialog.svelte";
    import Modal from "$lib/components/Modal.svelte";
    import type { Tenant } from "$lib/types";

    let { children }: { children?: Snippet } = $props();

    let keyInput = $state("");
    let loginError = $state("");
    let collapsed = $state(false);
    let mobileOpen = $state(false);
    let showShortcuts = $state(false);
    let tenants = $state<Tenant[]>([]);

    const path = $derived(page.url.pathname.slice(base.length) || "/");
    const isPublic = $derived(path === "/" || path.startsWith("/docs"));

    const nav = $derived([
        { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
        { href: "/sessions", label: "Sessions", icon: Smartphone },
        { href: "/inbox", label: "Conversations", icon: Inbox },
        { href: "/messages", label: "Messages", icon: MessageSquare },
        { href: "/contacts", label: "Contacts", icon: Contact },
        { href: "/webhooks", label: "Webhooks", icon: Webhook },
        { href: "/api-keys", label: "Clés API", icon: Key },
        ...(auth.isAdmin ? [{ href: "/tenants", label: "Tenants", icon: Building2 }] : []),
        { href: "/settings", label: "Paramètres", icon: Settings },
    ]);

    onMount(async () => {
        theme.init();
        collapsed = localStorage.getItem("ws_sidebar") === "collapsed";
        await auth.restore();
    });

    // Flux temps reel actif tant qu'on est connecte (et relance si on change de tenant)
    $effect(() => {
        const tenantId = auth.me?.tenant.id;
        if (!tenantId) return;
        live.start();
        return () => live.stopStream();
    });

    // Liste des tenants pour le selecteur admin
    $effect(() => {
        if (auth.isAdmin) api.tenants.list().then((r) => (tenants = r.tenants)).catch(() => undefined);
    });

    // Fermer le menu mobile a chaque navigation
    $effect(() => {
        void path;
        mobileOpen = false;
    });

    async function login(e: SubmitEvent) {
        e.preventDefault();
        loginError = "";
        try {
            await auth.login(keyInput.trim());
            keyInput = "";
            if (path === "/") goto(`${base}/dashboard`);
        } catch (err) {
            loginError = (err as Error).message;
        }
    }

    function logout() {
        auth.logout();
        toast("Déconnecté");
    }

    async function switchTenant(id: string) {
        try {
            await auth.actAs(id);
            toast(`Vous agissez pour : ${auth.me?.tenant.name === "__admin__" ? "Administration" : auth.me?.tenant.name}`, "success");
        } catch (e) {
            toast((e as Error).message, "error");
        }
    }

    function toggleSidebar() {
        collapsed = !collapsed;
        localStorage.setItem("ws_sidebar", collapsed ? "collapsed" : "open");
    }

    function onKeydown(e: KeyboardEvent) {
        if (!auth.loggedIn || isPublic) return;
        const target = e.target as HTMLElement;
        if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
        if (e.key === "?") showShortcuts = true;
        if ((e.ctrlKey || e.metaKey) && /^[1-9]$/.test(e.key)) {
            const item = nav[Number(e.key) - 1];
            if (item) {
                e.preventDefault();
                goto(base + item.href);
            }
        }
    }

    const current = $derived(nav.find((n) => path.startsWith(n.href)));
    const tenantName = $derived(auth.me?.tenant.name === "__admin__" ? "Administration" : auth.me?.tenant.name);
</script>

<svelte:window onkeydown={onKeydown} />
<svelte:head><title>{current ? `${current.label} — ` : ""}WhatsApp Service</title></svelte:head>

{#if isPublic}
    {@render children?.()}
{:else if !auth.ready}
    <div class="h-screen flex items-center justify-center"><MessageCircle class="w-8 h-8 text-forest animate-pulse" /></div>
{:else if !auth.loggedIn}
    <!-- Connexion -->
    <div class="min-h-screen flex items-center justify-center p-6">
        <div class="w-full max-w-sm">
            <div class="text-center mb-8">
                <div class="w-14 h-14 rounded-2xl bg-moss-light flex items-center justify-center mx-auto">
                    <MessageCircle class="w-7 h-7 text-forest" />
                </div>
                <h1 class="text-xl font-semibold mt-4">WhatsApp Service</h1>
                <p class="text-sm text-warm-muted mt-1">Connectez-vous avec votre clé API</p>
            </div>
            <form class="card p-6 shadow-sm" onsubmit={login}>
                <label for="api-key" class="label">Clé API</label>
                <input id="api-key" type="password" class="input" bind:value={keyInput} placeholder="sk_… ou clé administrateur" autocomplete="current-password" />
                {#if loginError}<p class="text-xs text-danger mt-2">{loginError}</p>{/if}
                <button type="submit" class="btn-primary w-full mt-4" disabled={!keyInput.trim() || auth.checking}>
                    {auth.checking ? "Vérification…" : "Se connecter"}
                </button>
                <p class="text-xs text-warm-muted mt-4 leading-relaxed">
                    La clé est conservée dans ce navigateur uniquement. Une clé de tenant se crée avec la clé admin
                    (page Tenants) ou en CLI : <code class="kbd">wsvc tenants create Nom --with-key</code>
                </p>
            </form>
            <div class="flex justify-center gap-4 mt-5 text-xs text-warm-muted">
                <a href="{base}/" class="hover:text-forest">Accueil</a>
                <a href="{base}/docs" class="hover:text-forest">Documentation</a>
                <a href="/api-docs" class="hover:text-forest">Référence API</a>
            </div>
        </div>
    </div>
{:else}
    <div class="flex h-screen">
        <!-- Barre laterale -->
        {#if mobileOpen}
            <button class="fixed inset-0 bg-black/30 z-30 lg:hidden" onclick={() => (mobileOpen = false)} aria-label="Fermer le menu"></button>
        {/if}
        <aside
            class="fixed lg:static inset-y-0 left-0 z-40 bg-surface border-r border-warm-border flex flex-col shrink-0 transition-all duration-200
                {collapsed ? 'lg:w-16' : 'lg:w-60'} w-60 {mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}"
        >
            <div class="h-14 px-4 border-b border-warm-border flex items-center gap-2.5">
                <MessageCircle class="w-5 h-5 text-forest shrink-0 {collapsed ? 'lg:mx-auto' : ''}" />
                <div class="flex-1 min-w-0 {collapsed ? 'lg:hidden' : ''}">
                    <p class="font-semibold text-sm truncate">WhatsApp Service</p>
                </div>
                <button onclick={toggleSidebar} class="icon-btn hidden lg:block {collapsed ? 'lg:hidden' : ''}" aria-label="Réduire">
                    <PanelLeftClose class="w-4 h-4" />
                </button>
            </div>

            <nav class="flex-1 p-2.5 space-y-0.5 overflow-y-auto">
                {#each nav as item, i}
                    {@const active = path.startsWith(item.href)}
                    <a
                        href={base + item.href}
                        class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                            {active ? 'bg-moss-light text-forest font-medium' : 'text-warm-muted hover:bg-subtle hover:text-warm-text'}"
                        title={collapsed ? item.label : undefined}
                        aria-current={active ? "page" : undefined}
                    >
                        <item.icon class="w-4 h-4 shrink-0" />
                        <span class="flex-1 truncate {collapsed ? 'lg:hidden' : ''}">{item.label}</span>
                        {#if i < 9}<span class="text-[10px] text-warm-muted/50 font-mono {collapsed ? 'lg:hidden' : ''}">⌃{i + 1}</span>{/if}
                    </a>
                {/each}
            </nav>

            <div class="p-2.5 border-t border-warm-border space-y-0.5">
                {#if collapsed}
                    <button onclick={toggleSidebar} class="hidden lg:flex w-full justify-center icon-btn" aria-label="Développer"><PanelLeft class="w-4 h-4" /></button>
                {/if}
                <a href="{base}/docs" class="flex items-center gap-3 px-3 py-2 text-sm text-warm-muted hover:bg-subtle hover:text-warm-text rounded-lg" title="Documentation">
                    <BookOpen class="w-4 h-4 shrink-0" /><span class={collapsed ? "lg:hidden" : ""}>Documentation</span>
                </a>
                <button onclick={logout} class="w-full flex items-center gap-3 px-3 py-2 text-sm text-warm-muted hover:text-danger hover:bg-danger-soft rounded-lg" title="Déconnexion">
                    <LogOut class="w-4 h-4 shrink-0" /><span class={collapsed ? "lg:hidden" : ""}>Déconnexion</span>
                </button>
            </div>
        </aside>

        <!-- Contenu -->
        <div class="flex-1 flex flex-col min-w-0">
            <header class="h-14 bg-surface border-b border-warm-border flex items-center gap-3 px-4 lg:px-6 shrink-0">
                <button class="icon-btn lg:hidden" onclick={() => (mobileOpen = true)} aria-label="Menu"><Menu class="w-5 h-5" /></button>
                <p class="text-sm font-medium flex-1 truncate">{current?.label ?? ""}</p>

                <span class="hidden sm:flex items-center gap-1.5 text-xs text-warm-muted" title={live.connected ? "Mises à jour en temps réel actives" : "Temps réel indisponible, reconnexion…"}>
                    <span class="w-2 h-2 rounded-full {live.connected ? 'bg-forest' : 'bg-warn animate-pulse'}"></span>
                    {live.connected ? "En direct" : "Hors ligne"}
                </span>

                {#if auth.isAdmin}
                    <select
                        class="input w-auto py-1.5 text-xs max-w-48"
                        value={auth.me?.tenant.name === "__admin__" ? "" : auth.me?.tenant.id}
                        onchange={(e) => switchTenant((e.target as HTMLSelectElement).value)}
                        title="Agir au nom d'un tenant"
                    >
                        <option value="">Administration</option>
                        {#each tenants.filter((t) => !t.isSystem) as t}<option value={t.id}>{t.name}</option>{/each}
                    </select>
                    <span class="text-[11px] bg-forest/10 text-forest px-2 py-1 rounded-full font-medium">Admin</span>
                {:else}
                    <span class="text-xs text-warm-muted truncate max-w-40">{tenantName}</span>
                {/if}

                <button class="icon-btn" onclick={() => theme.toggle()} aria-label="Changer de thème" title="Thème clair / sombre">
                    {#if theme.dark}<Sun class="w-4 h-4" />{:else}<Moon class="w-4 h-4" />{/if}
                </button>
            </header>

            <main class="flex-1 overflow-auto">
                {#key auth.me?.tenant.id}
                    {@render children?.()}
                {/key}
            </main>
        </div>
    </div>
{/if}

<Modal open={showShortcuts} title="Raccourcis clavier" onClose={() => (showShortcuts = false)} size="max-w-sm">
    <div class="space-y-2 text-sm">
        {#each nav as item, i}
            <div class="flex justify-between"><span>{item.label}</span><kbd class="kbd">Ctrl+{i + 1}</kbd></div>
        {/each}
        <div class="flex justify-between border-t border-warm-border pt-2"><span>Afficher cette aide</span><kbd class="kbd">?</kbd></div>
    </div>
</Modal>

<ConfirmDialog />

<div class="fixed bottom-4 right-4 z-[60] space-y-2 max-w-sm" aria-live="polite">
    {#each toasts as t (t.id)}
        <div
            class="px-4 py-3 rounded-lg shadow-lg text-sm font-medium animate-fade-up
                {t.type === 'success' ? 'bg-forest text-on-forest' : t.type === 'error' ? 'bg-danger text-white' : 'bg-warm-text text-cream'}"
        >
            {t.message}
        </div>
    {/each}
</div>
