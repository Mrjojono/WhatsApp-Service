<script lang="ts">
    /** Parametres : chaque carte est un composant de lib/features/settings. */
    import { base } from "$app/paths";
    import { BookOpen, Code2 } from "lucide-svelte";
    import { PageHeader } from "$lib/components/ui";
    import { API_DOCS_URL } from "$lib/api";
    import { AccountCard, CliCard, ServiceCard, ThemeCard } from "$lib/features/settings";
</script>

<div class="page page-narrow">
    <PageHeader title="Paramètres" subtitle="Compte, apparence et état du service." />
    <AccountCard />
    <ThemeCard />
    <ServiceCard />
    <CliCard />
    <section class="links">
        <a href="{base}/docs" class="card link-card"><span class="glyph"><BookOpen class="icon-lg" /></span>Guide d'utilisation</a>
        <a href={API_DOCS_URL} class="card link-card"><span class="glyph"><Code2 class="icon-lg" /></span>Référence API (OpenAPI)</a>
    </section>
</div>

<style lang="postcss" src="./page.css"></style>
