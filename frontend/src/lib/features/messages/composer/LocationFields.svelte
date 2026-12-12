<script lang="ts">
    /** Coordonnees d'une localisation. */
    import type { ComposerForm } from "./composer.svelte";

    let { form }: { form: ComposerForm } = $props();
</script>

<div class="form-grid">
    <div><label class="label" for="lat">Latitude</label><input id="lat" class="input" bind:value={form.lat} placeholder="6.1319" /></div>
    <div><label class="label" for="lng">Longitude</label><input id="lng" class="input" bind:value={form.lng} placeholder="1.2228" /></div>
    <div class="full"><label class="label" for="place">Nom du lieu (optionnel)</label><input id="place" class="input" bind:value={form.placeName} /></div>
</div>

<style lang="postcss" src="./LocationFields.css"></style>
