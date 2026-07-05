<script lang="ts">
    import "../app.css";
    import { page } from "$app/stores";
    import { goto } from "$app/navigation";
    import { apiKey, isAdmin, toasts, addToast } from "$lib/stores";
    import {
        setApiKey,
        clearApiKey,
        health,
        getStats,
        getApiKey,
    } from "$lib/api";
    import { onMount } from "svelte";
    import type { SvelteComponent } from "svelte";
    import {
        LayoutDashboard,
        Smartphone,
        MessageSquare,
        Building2,
        Key,
        MessageCircle,
        LogOut,
        Settings,
        PanelLeftClose,
        PanelLeft,
        Contact,
    } from "lucide-svelte";

    let { children }: { children?: import("svelte").Snippet } = $props();

    let keyInput = $state("");
    let checkingKey = $state(false);
    let showHelp = $state(false);
    let sidebarCollapsed = $state(false);

    let isPublic = $derived(
        $page.route.id === "/" || $page.route.id === "/docs"
    );
    let isDashboard = $derived($page.route.id === "/dashboard");

    const nav = [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, shortcut: "1" },
        {
            href: "/sessions",
            label: "Sessions",
            icon: Smartphone,
            shortcut: "2",
        },
        {
            href: "/messages",
            label: "Messages",
            icon: MessageSquare,
            shortcut: "3",
        },
        { href: "/tenants", label: "Tenants", icon: Building2, shortcut: "4" },
        { href: "/api-keys", label: "Clés API", icon: Key, shortcut: "5" },
        { href: "/contacts", label: "Contacts", icon: Contact, shortcut: "7" },
        { href: "/settings", label: "Paramètres", icon: Settings, shortcut: "8" },
    ];

    $effect(() => {
        if ($apiKey && $page.route.id === "/") {
            goto("/dashboard");
        }
    });

    onMount(async () => {
        const savedKey = getApiKey();
        if (savedKey) {
            keyInput = savedKey;
            await verifyKey(savedKey);
        }
    });

    function handleKeydown(e: KeyboardEvent) {
        if (!$apiKey || isPublic) return;
        if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
            showHelp = true;
            return;
        }
        const key = e.key;
        if (e.ctrlKey || e.metaKey) {
            const idx = parseInt(key);
            if (idx >= 1 && idx <= nav.length && nav[idx - 1]) {
                e.preventDefault();
                goto(nav[idx - 1].href);
            }
        }
    }

    async function verifyKey(key: string) {
        checkingKey = true;
        try {
            const healthy = await health();
            setApiKey(key);
            apiKey.set(key);
            try {
                await getStats();
                isAdmin.set(true);
            } catch {
                isAdmin.set(false);
            }
            addToast(
                `Connecté (uptime: ${Math.floor(healthy.uptime)}s)`,
                "success",
            );
        } catch (e: any) {
            clearApiKey();
            apiKey.set("");
            isAdmin.set(false);
            addToast(e.message || "Clé invalide", "error");
        }
        checkingKey = false;
    }

    function handleKeyDown(e: KeyboardEvent) {
        if (e.key === "Enter" && keyInput.trim()) {
            verifyKey(keyInput.trim());
        }
    }

    function disconnect() {
        clearApiKey();
        apiKey.set("");
        isAdmin.set(false);
        keyInput = "";
        addToast("Déconnecté", "info");
    }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="flex h-screen">
    <!-- Sidebar -->
    {#if $apiKey && !isPublic}
        <aside
            class="bg-white border-r border-warm-border flex flex-col shrink-0 transition-all duration-200 {sidebarCollapsed
                ? 'w-16'
                : 'w-60'}"
        >
            <div class="p-5 border-b border-warm-border flex items-center gap-2.5">
                <MessageCircle class="w-5 h-5 text-forest shrink-0" />
                {#if !sidebarCollapsed}
                    <div class="flex-1 min-w-0">
                        <h1 class="font-semibold text-warm-text text-sm truncate">
                            WhatsApp
                        </h1>
                        <p class="text-xs text-warm-muted">Service</p>
                    </div>
                {/if}
                <button
                    onclick={() => (sidebarCollapsed = !sidebarCollapsed)}
                    class="p-1 rounded-lg hover:bg-[#F5F3EE] text-warm-muted hover:text-warm-text transition-colors {sidebarCollapsed
                        ? 'mx-auto'
                        : ''}"
                    title={sidebarCollapsed ? 'Développer' : 'Réduire'}
                >
                    {#if sidebarCollapsed}
                        <PanelLeft class="w-4 h-4" />
                    {:else}
                        <PanelLeftClose class="w-4 h-4" />
                    {/if}
                </button>
            </div>

            <nav class="flex-1 p-3 space-y-1">
                {#each nav as item}
                    <a
                        href={item.href}
                        class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors {$page
                            .route.id === item.href
                            ? 'bg-moss-light text-forest font-medium'
                            : 'text-warm-muted hover:bg-[#F5F3EE] hover:text-warm-text'}"
                        title={sidebarCollapsed ? item.label : ''}
                    >
                        <item.icon class="w-4 h-4 shrink-0" />
                        {#if !sidebarCollapsed}
                            <span class="flex-1 truncate">{item.label}</span>
                            <span class="text-[10px] text-warm-muted/50 font-mono"
                                >Ctrl+{item.shortcut}</span
                            >
                        {/if}
                    </a>
                {/each}
            </nav>

            <div class="p-3 border-t border-warm-border space-y-1">
                <button
                    onclick={() => (showHelp = true)}
                    class="w-full flex items-center gap-2 px-3 py-2 text-sm text-warm-muted hover:bg-[#F5F3EE] hover:text-warm-text rounded-lg transition-colors"
                    title={sidebarCollapsed ? 'Raccourcis' : ''}
                >
                    <span
                        class="flex items-center justify-center w-4 h-4 text-[10px] font-mono border border-current rounded shrink-0"
                        >?</span
                    >
                    {#if !sidebarCollapsed}
                        <span>Raccourcis</span>
                    {/if}
                </button>
                <button
                    onclick={disconnect}
                    class="w-full flex items-center gap-2 px-3 py-2 text-sm text-warm-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title={sidebarCollapsed ? 'Déconnexion' : ''}
                >
                    <LogOut class="w-4 h-4 shrink-0" />
                    {#if !sidebarCollapsed}
                        <span>Déconnexion</span>
                    {/if}
                </button>
            </div>
        </aside>
    {/if}

    <!-- Main -->
    <div class="flex-1 flex flex-col min-w-0">
    {#if $apiKey && !isPublic}
                <!-- Header -->
            <header
                class="h-14 bg-white border-b border-warm-border flex items-center justify-between px-6 shrink-0"
            >
                <p class="text-sm text-warm-muted">
                    {$page.route.id === "/dashboard"
                        ? "Dashboard"
                        : $page.route.id ? $page.route.id.slice(1).replace("/", " > ") : ""}
                </p>
                <div class="flex items-center gap-3">
                    {#if $isAdmin}
                        <span
                            class="text-xs bg-forest/10 text-forest px-2 py-1 rounded-full font-medium"
                            >Admin</span
                        >
                    {:else}
                        <span
                            class="text-xs bg-warm-border text-warm-muted px-2 py-1 rounded-full font-medium"
                            >Utilisateur</span
                        >
                    {/if}
                </div>
            </header>
        {/if}

        <!-- Content -->
        <main class="flex-1 overflow-auto {$apiKey || isPublic ? 'p-6' : ''}">
            {#if !$apiKey && !isPublic}
                <!-- Login screen -->
                <div class="h-full flex items-center justify-center bg-cream">
                    <div class="w-full max-w-sm mx-auto p-8">
                        <div class="text-center mb-8">
                            <MessageCircle
                                class="w-12 h-12 text-forest mx-auto"
                            />
                            <h1
                                class="text-xl font-semibold text-warm-text mt-4"
                            >
                                WhatsApp Service
                            </h1>
                            <p class="text-sm text-warm-muted mt-1">
                                Connectez-vous avec votre clé API
                            </p>
                        </div>

                        <div
                            class="bg-white rounded-xl shadow-sm border border-warm-border p-6"
                        >
                            <label
                                for="api-key"
                                class="block text-sm font-medium text-warm-text mb-2"
                                >Clé API</label
                            >
                            <input
                                id="api-key"
                                type="password"
                                bind:value={keyInput}
                                onkeydown={handleKeyDown}
                                placeholder="sk_..."
                                class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white placeholder:text-warm-muted/50"
                            />
                            <button
                                onclick={() => verifyKey(keyInput.trim())}
                                disabled={!keyInput.trim() || checkingKey}
                                class="mt-3 w-full px-4 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                            {checkingKey
                                ? "Vérification..."
                                : "Se connecter"}
                            </button>
                            <a
                                href="/docs"
                                class="mt-4 block text-center text-xs text-warm-muted hover:text-forest transition-colors"
                            >
                                Documentation API &rsaquo;
                            </a>
                        </div>
                    </div>
                </div>
            {:else if $apiKey || isPublic}
                {@render children()}
            {/if}
        </main>
    </div>
</div>

{#if showHelp}
    <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
    <div
        class="fixed inset-0 bg-black/30 z-50 flex items-center justify-center"
        onclick={() => (showHelp = false)}
        onkeydown={(e) => e.key === "Escape" && (showHelp = false)}
        role="dialog"
        tabindex="-1"
    >
        <div
            class="bg-white rounded-xl shadow-xl p-6 max-w-sm mx-4 w-full"
            onclick={(e) => e.stopPropagation()}
        >
            <h3 class="text-sm font-semibold text-warm-text mb-3">
                Raccourcis clavier
            </h3>
            <div class="space-y-2 text-sm">
                {#each nav as item}
                    <div class="flex items-center justify-between">
                        <span class="text-warm-text">{item.label}</span>
                        <kbd
                            class="px-2 py-0.5 bg-[#F5F3EE] rounded text-xs font-mono text-warm-muted"
                            >Ctrl+{item.shortcut}</kbd
                        >
                    </div>
                {/each}
                <div class="border-t border-warm-border my-2"></div>
                <div class="flex items-center justify-between">
                    <span class="text-warm-text">Aide</span>
                    <kbd
                        class="px-2 py-0.5 bg-[#F5F3EE] rounded text-xs font-mono text-warm-muted"
                        >?</kbd
                    >
                </div>
            </div>
            <button
                onclick={() => (showHelp = false)}
                class="mt-4 w-full px-4 py-2 text-sm text-white bg-forest rounded-lg hover:bg-sage transition-colors"
            >
                Fermer
            </button>
        </div>
    </div>
{/if}

<!-- Toasts -->
<div class="fixed bottom-4 right-4 z-50 space-y-2">
    {#each $toasts as toast (toast.id)}
        <div
            class="px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white transition-all"
            class:bg-forest={toast.type === "success"}
            class:bg-red-600={toast.type === "error"}
            class:bg-warm-muted={toast.type === "info"}
        >
            {toast.message}
        </div>
    {/each}
</div>

<style>
    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(8px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
</style>
