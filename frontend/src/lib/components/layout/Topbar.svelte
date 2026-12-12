<script lang="ts">
    /** En-tete : titre de la page, etat du temps reel, selecteur de tenant (admin), theme. */
    import { Menu, Moon, Sun } from "lucide-svelte";
    import { auth, live, theme } from "$lib/state";
    import { shell } from "./shell.svelte";

    let { title }: { title: string } = $props();

    const actingId = $derived(auth.actingAsTenant ? auth.me?.tenant.id : "");
</script>

<header class="topbar">
    <button class="icon-btn burger" onclick={() => (shell.mobileOpen = true)} aria-label="Menu"><Menu class="icon-lg" /></button>
    <p class="title">{title}</p>

    <span class="live" title={live.connected ? "Mises à jour en temps réel actives" : "Temps réel indisponible, reconnexion…"}>
        <span class="dot" class:on={live.connected}></span>
        {live.connected ? "En direct" : "Hors ligne"}
    </span>

    {#if auth.isAdmin}
        <select
            class="input input-sm tenant-select"
            value={actingId}
            onchange={(e) => shell.switchTenant(e.currentTarget.value)}
            title="Agir au nom d'un tenant"
        >
            <option value="">Administration</option>
            {#each shell.tenants as t (t.id)}<option value={t.id}>{t.name}</option>{/each}
        </select>
        <span class="admin">Admin</span>
    {:else}
        <span class="tenant">{auth.tenantName}</span>
    {/if}

    <button class="icon-btn" onclick={() => theme.toggle()} aria-label="Changer de thème" title="Thème clair / sombre">
        {#if theme.dark}<Sun class="icon" />{:else}<Moon class="icon" />{/if}
    </button>
</header>

<style lang="postcss" src="./Topbar.css"></style>
