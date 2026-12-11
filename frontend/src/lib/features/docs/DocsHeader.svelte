<script lang="ts">
    /** En-tete collant de la documentation. */
    import { base } from "$app/paths";
    import { ArrowLeft, Code2, MessageCircle } from "lucide-svelte";
    import { API_DOCS_URL } from "$lib/api";
</script>

<header class="header">
    <div class="inner">
        <a href="{base}/" class="brand"><span class="logo"><MessageCircle class="icon-lg" /></span>WhatsApp Service</a>
        <span class="muted crumb">/ Documentation</span>
        <div class="spacer"></div>
        <a href={API_DOCS_URL} class="btn-ghost btn-sm"><Code2 class="icon-sm" />Référence API</a>
        <a href="{base}/dashboard" class="btn-primary btn-sm"><ArrowLeft class="icon-sm" />Dashboard</a>
    </div>
</header>

<style lang="postcss" src="./DocsHeader.css"></style>
