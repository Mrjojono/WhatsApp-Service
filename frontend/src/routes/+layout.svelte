<script lang="ts">
    /** Racine : pages publiques (accueil, docs) ou application connectee (barre laterale + contenu). */
    import "../app.css";
    import { onMount, type Snippet } from "svelte";
    import { base } from "$app/paths";
    import { page } from "$app/state";
    import { auth, reloadIfOutdated, theme } from "$lib/state";
    import { ConfirmDialog, Toasts } from "$lib/components/ui";
    import { isPublicPath, LoginScreen, shell, ShortcutsModal, Sidebar, Splash, Topbar } from "$lib/components/layout";

    let { children }: { children?: Snippet } = $props();

    const path = $derived(page.url.pathname.slice(base.length) || "/");
    const isPublic = $derived(isPublicPath(path));
    const current = $derived(shell.current(path));

    onMount(() => {
        void reloadIfOutdated();
        theme.init();
        shell.init();
        auth.restore();
    });

    // Flux temps reel tant qu'on est connecte (relance au changement de tenant)
    $effect(() => {
        if (auth.me?.tenant.id) return shell.startLive();
    });
    $effect(() => {
        if (auth.isAdmin) shell.loadTenants();
    });
    // Fermer le menu mobile a chaque navigation
    $effect(() => {
        void path;
        shell.mobileOpen = false;
    });
</script>

<svelte:window onkeydown={(e) => auth.loggedIn && !isPublic && shell.onKeydown(e)} />
<svelte:head><title>{current ? `${current.label} — ` : ""}WhatsApp Service</title></svelte:head>

{#if isPublic}
    {@render children?.()}
{:else if !auth.ready}
    <Splash />
{:else if !auth.loggedIn}
    <LoginScreen {path} />
{:else}
    <div class="app">
        <Sidebar {path} />
        <div class="content">
            <Topbar title={current?.label ?? ""} />
            <main class="main">
                {#key auth.me?.tenant.id}
                    {@render children?.()}
                {/key}
            </main>
        </div>
    </div>
    <ShortcutsModal />
{/if}

<ConfirmDialog />
<Toasts />

<style lang="postcss" src="./layout.css"></style>
