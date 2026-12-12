<script lang="ts">
    /** Carte d'une session WhatsApp avec ses actions. */
    import { History, LogOut, Pencil, Play, QrCode, Smartphone, Square, Trash2 } from "lucide-svelte";
    import type { Session } from "$lib/api/types";
    import { Badge, Menu, type MenuItem } from "$lib/components/ui";
    import { awaitingLink, isRunning, phoneLine, statusDetail } from "./session-card";
    import type { SessionsPage } from "./sessions.svelte";

    let { session: s, page, showTenant = false }: { session: Session; page: SessionsPage; showTenant?: boolean } = $props();

    const menu: MenuItem[] = $derived([
        { label: "Renommer", icon: Pencil, onSelect: () => (page.renaming = s) },
        { label: "Historique", icon: History, onSelect: () => (page.historyOf = s) },
        { label: "Délier l'appareil", icon: LogOut, hidden: !s.linked, onSelect: () => page.act(s, "logout") },
        { label: "Supprimer", icon: Trash2, danger: true, onSelect: () => page.remove(s) },
    ]);
</script>

<div class="card session">
    <div class="head">
        <div class="phone-icon" class:online={s.status === "connected"}><Smartphone class="icon-lg" /></div>
        <div class="identity">
            <p class="name">{s.name}</p>
            <p class="phone">{phoneLine(s)}</p>
            {#if showTenant && s.tenantName}<p class="tenant">Tenant : {s.tenantName}</p>{/if}
        </div>
        <Menu items={menu} />
    </div>

    <div class="status">
        <Badge status={s.status} />
        <span>{statusDetail(s)}</span>
    </div>

    <div class="buttons">
        {#if awaitingLink(s)}
            <button class="btn-primary btn-sm fill" onclick={() => (page.linking = s)}><QrCode class="icon-sm" />Afficher le QR code</button>
        {/if}
        {#if isRunning(s)}
            <button class="btn-secondary btn-sm fill" onclick={() => page.act(s, "disconnect")}><Square class="icon-sm" />Déconnecter</button>
        {:else}
            <button class="btn-secondary btn-sm fill" onclick={() => page.act(s, "connect")}><Play class="icon-sm" />{s.linked ? "Connecter" : "Relier"}</button>
        {/if}
    </div>
</div>

<style lang="postcss" src="./SessionCard.css"></style>
