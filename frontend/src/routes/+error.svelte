<script lang="ts">
    /** Page d'erreur (adresse inexistante, erreur de chargement). */
    import { base } from "$app/paths";
    import { page } from "$app/state";
    import { SearchX } from "lucide-svelte";
</script>

<svelte:head><title>{page.status} — WhatsApp Service</title></svelte:head>

<div class="screen">
    <span class="glyph"><SearchX class="w-10 h-10" /></span>
    <p class="code">{page.status}</p>
    <h1 class="title">{page.status === 404 ? "Page introuvable" : "Une erreur est survenue"}</h1>
    <p class="muted">{page.status === 404 ? "Cette adresse ne correspond à aucune page du dashboard." : page.error?.message}</p>
    <div class="actions">
        <a href="{base}/dashboard" class="btn-primary">Aller au dashboard</a>
        <a href="{base}/" class="btn-secondary">Accueil</a>
    </div>
</div>

<style lang="postcss" src="./error.css"></style>
