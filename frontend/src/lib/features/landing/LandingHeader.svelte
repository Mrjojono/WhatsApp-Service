<script lang="ts">
    import { base } from "$app/paths";
    import { MessageCircle } from "lucide-svelte";
    import { auth } from "$lib/state";
    import { API_DOCS_URL } from "$lib/api";
</script>

<header class="header">
    <div class="inner">
        <a href="{base}/" class="brand"><span class="logo"><MessageCircle class="icon-lg" /></span>WhatsApp Service</a>
        <div class="spacer"></div>
        <a href="{base}/docs" class="nav-link">Documentation</a>
        <a href={API_DOCS_URL} class="nav-link">API</a>
        <a href="{base}/dashboard" class="btn-primary btn-sm">{auth.loggedIn ? "Dashboard" : "Se connecter"}</a>
    </div>
</header>

<style lang="postcss" src="./LandingHeader.css"></style>
