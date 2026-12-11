<script lang="ts">
    import { onMount } from "svelte";
    import { base } from "$app/paths";
    import { BookOpen, Code2, LogOut, Moon, Server, Sun, Terminal } from "lucide-svelte";
    import { api, API_URL } from "$lib/api";
    import { auth, theme, toast } from "$lib/stores.svelte";

    let health = $state<{ status: string; uptime: number } | null>(null);
    let ready = $state<{ status: string; checks: Record<string, string> } | null>(null);
    const origin = API_URL || (typeof location !== "undefined" ? location.origin : "");

    onMount(async () => {
        [health, ready] = await Promise.all([api.health().catch(() => null), api.ready()]);
    });

    const uptime = $derived.by(() => {
        if (!health) return "—";
        const s = Math.floor(health.uptime);
        const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
        return d ? `${d} j ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
    });
</script>

<div class="p-4 lg:p-6 max-w-3xl mx-auto space-y-5">
    <div>
        <h1 class="page-title">Paramètres</h1>
        <p class="page-sub">Compte, apparence et état du service.</p>
    </div>

    <section class="card p-5 space-y-3">
        <h2 class="text-sm font-medium">Compte</h2>
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt class="text-warm-muted">Tenant</dt><dd>{auth.me?.tenant.name === "__admin__" ? "Administration" : auth.me?.tenant.name}</dd>
            <dt class="text-warm-muted">Identifiant</dt><dd class="font-mono text-xs">{auth.me?.tenant.id}</dd>
            <dt class="text-warm-muted">Rôle</dt><dd>{auth.isAdmin ? "Administrateur" : "Tenant"}</dd>
            {#if auth.me?.tenant.maxSessions !== null && auth.me?.tenant.maxSessions !== undefined}
                <dt class="text-warm-muted">Sessions max</dt><dd>{auth.me.tenant.maxSessions}</dd>
            {/if}
        </dl>
        <button class="btn-secondary btn-sm" onclick={() => { auth.logout(); toast("Déconnecté"); }}><LogOut class="w-3.5 h-3.5" />Se déconnecter</button>
    </section>

    <section class="card p-5 space-y-3">
        <h2 class="text-sm font-medium">Apparence</h2>
        <div class="flex gap-2">
            <button class="btn-sm {!theme.dark ? 'btn-primary' : 'btn-secondary'}" onclick={() => theme.dark && theme.toggle()}><Sun class="w-3.5 h-3.5" />Clair</button>
            <button class="btn-sm {theme.dark ? 'btn-primary' : 'btn-secondary'}" onclick={() => !theme.dark && theme.toggle()}><Moon class="w-3.5 h-3.5" />Sombre</button>
        </div>
    </section>

    <section class="card p-5 space-y-3">
        <h2 class="text-sm font-medium flex items-center gap-2"><Server class="w-4 h-4" />État du service</h2>
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt class="text-warm-muted">API</dt><dd class="font-mono text-xs">{origin}</dd>
            <dt class="text-warm-muted">Disponibilité</dt><dd>{uptime}</dd>
            {#each Object.entries(ready?.checks ?? {}) as [name, state]}
                <dt class="text-warm-muted capitalize">{name}</dt>
                <dd class={state === "ok" ? "text-forest" : "text-danger"}>{state === "ok" ? "Opérationnel" : state}</dd>
            {/each}
        </dl>
    </section>

    <section class="card p-5 space-y-3">
        <h2 class="text-sm font-medium flex items-center gap-2"><Terminal class="w-4 h-4" />Ligne de commande</h2>
        <p class="text-sm text-warm-muted">Le CLI <code class="kbd">wsvc</code> donne accès à tout le service depuis un terminal (sessions, envoi, suivi en direct…).</p>
        <pre class="bg-subtle rounded-lg p-3 text-xs overflow-x-auto">{`wsvc login --url ${origin}
wsvc sessions new Support   # affiche le QR code dans le terminal
wsvc send 22890123456 "Bonjour !"
wsvc tail                   # evenements en direct`}</pre>
    </section>

    <section class="grid sm:grid-cols-2 gap-4">
        <a href="{base}/docs" class="card p-5 hover:border-sage/60 flex items-center gap-3"><BookOpen class="w-5 h-5 text-forest" /><span class="text-sm font-medium">Guide d'utilisation</span></a>
        <a href="/api-docs" class="card p-5 hover:border-sage/60 flex items-center gap-3"><Code2 class="w-5 h-5 text-forest" /><span class="text-sm font-medium">Référence API (OpenAPI)</span></a>
    </section>
</div>
