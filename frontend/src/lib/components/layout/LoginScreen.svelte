<script lang="ts">
    /** Ecran de connexion (adresse du serveur et cle API conservees dans le navigateur). */
    import { apiDocsUrl } from "$lib/api";
    import { base } from "$app/paths";
    import { MessageCircle } from "lucide-svelte";
    import { auth } from "$lib/state";
    import { LoginForm } from "./login.svelte";

    let { path }: { path: string } = $props();
    const form = new LoginForm();
</script>

<div class="screen">
    <div class="box">
        <div class="hero">
            <div class="logo"><MessageCircle class="icon-lg" /></div>
            <h1 class="title">WhatsApp Service</h1>
            <p class="muted">Connectez-vous avec votre clé API</p>
        </div>
        <form
            class="card form-card"
            onsubmit={(e) => {
                e.preventDefault();
                form.submit(path);
            }}
        >
            {#if form.showServer}
                <label for="server" class="label">Serveur</label>
                <input id="server" type="url" class="input" bind:value={form.server} placeholder="https://api.mondomaine.com" />
                <p class="hint field-gap">Laisser vide pour : {form.defaultServer}</p>
            {:else}
                <p class="server-line">
                    Serveur : <span class="mono">{form.server || form.defaultServer}</span>
                    <button type="button" class="link" onclick={() => (form.showServer = true)}>Modifier</button>
                </p>
            {/if}
            <label for="api-key" class="label">Clé API</label>
            <input id="api-key" type="password" class="input" bind:value={form.key} placeholder="sk_live_… ou clé administrateur" autocomplete="current-password" />
            {#if form.error}<p class="error-text">{form.error}</p>{/if}
            <button type="submit" class="btn-primary btn-block submit" disabled={!form.canSubmit}>
                {auth.checking ? "Vérification…" : "Se connecter"}
            </button>
            <p class="help">
                Le serveur et la clé sont conservés dans ce navigateur uniquement. Une clé de tenant se crée avec la clé admin (page Tenants) ou en CLI :
                <code class="kbd">wsvc tenants create Nom --with-key</code>
            </p>
        </form>
        <div class="links">
            <a href="{base}/">Accueil</a>
            <a href="{base}/docs">Documentation</a>
            <a href={apiDocsUrl()}>Référence API</a>
        </div>
    </div>
</div>

<style lang="postcss" src="./LoginScreen.css"></style>
