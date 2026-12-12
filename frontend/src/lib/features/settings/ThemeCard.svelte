<script lang="ts">
    /** Choix du theme clair / sombre. */
    import { Moon, Sun } from "lucide-svelte";
    import { theme } from "$lib/state";
</script>

<section class="card card-body block">
    <h2 class="section-title">Apparence</h2>
    <div class="row">
        <button class="btn-sm" class:btn-primary={!theme.dark} class:btn-secondary={theme.dark} onclick={() => theme.set(false)}><Sun class="icon-sm" />Clair</button>
        <button class="btn-sm" class:btn-primary={theme.dark} class:btn-secondary={!theme.dark} onclick={() => theme.set(true)}><Moon class="icon-sm" />Sombre</button>
    </div>
</section>

<style lang="postcss" src="./ThemeCard.css"></style>
