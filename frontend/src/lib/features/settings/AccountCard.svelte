<script lang="ts">
    /** Compte courant (tenant, role, limites) et deconnexion. */
    import { LogOut } from "lucide-svelte";
    import { auth, toast } from "$lib/state";

    function logout() {
        auth.logout();
        toast("Déconnecté");
    }
</script>

<section class="card card-body block">
    <h2 class="section-title">Compte</h2>
    <dl class="props">
        <dt>Tenant</dt><dd>{auth.tenantName}</dd>
        <dt>Identifiant</dt><dd class="mono">{auth.me?.tenant.id}</dd>
        <dt>Rôle</dt><dd>{auth.isAdmin ? "Administrateur" : "Tenant"}</dd>
        {#if auth.me?.tenant.maxSessions != null}
            <dt>Sessions max</dt><dd>{auth.me.tenant.maxSessions}</dd>
        {/if}
    </dl>
    <button class="btn-secondary btn-sm" onclick={logout}><LogOut class="icon-sm" />Se déconnecter</button>
</section>

<style lang="postcss" src="./AccountCard.css"></style>
