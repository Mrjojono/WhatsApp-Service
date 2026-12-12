<script lang="ts">
    /** Barre laterale : navigation principale, documentation, deconnexion. */
    import { base } from "$app/paths";
    import { BookOpen, LogOut, MessageCircle, PanelLeft, PanelLeftClose } from "lucide-svelte";
    import { auth, toast } from "$lib/state";
    import { shell } from "./shell.svelte";

    let { path }: { path: string } = $props();

    function logout() {
        auth.logout();
        toast("Déconnecté");
    }
</script>

{#if shell.mobileOpen}
    <button class="scrim" onclick={() => (shell.mobileOpen = false)} aria-label="Fermer le menu"></button>
{/if}

<aside class="sidebar" class:collapsed={shell.collapsed} class:open={shell.mobileOpen}>
    <div class="brand">
        <span class="logo"><MessageCircle class="icon-lg" /></span>
        <p class="name">WhatsApp Service</p>
        <button onclick={() => shell.toggleSidebar()} class="icon-btn collapse" aria-label="Réduire">
            <PanelLeftClose class="icon" />
        </button>
    </div>

    <nav class="nav">
        {#each shell.nav as item, i (item.href)}
            {@const active = path.startsWith(item.href)}
            <a
                href={base + item.href}
                class="link"
                class:active
                title={shell.collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
            >
                <item.icon class="icon" />
                <span class="text">{item.label}</span>
                {#if i < 9}<span class="shortcut">⌃{i + 1}</span>{/if}
            </a>
        {/each}
    </nav>

    <div class="bottom">
        {#if shell.collapsed}
            <button onclick={() => shell.toggleSidebar()} class="icon-btn expand" aria-label="Développer"><PanelLeft class="icon" /></button>
        {/if}
        <a href="{base}/docs" class="link" title="Documentation">
            <BookOpen class="icon" /><span class="text">Documentation</span>
        </a>
        <button onclick={logout} class="link logout" title="Déconnexion">
            <LogOut class="icon" /><span class="text">Déconnexion</span>
        </button>
    </div>
</aside>

<style lang="postcss" src="./Sidebar.css"></style>
