<script lang="ts">
    /** Destinataires d'une diffusion : numeros saisis et/ou groupes de contacts (tags). */
    import { Tag } from "lucide-svelte";
    import { ChipFilter } from "$lib/components/ui";
    import type { ComposerForm } from "./composer.svelte";

    let { form }: { form: ComposerForm } = $props();

    const tagItems = $derived(form.tags.map((t) => ({ value: t.tag, count: t.count })));
</script>

<div>
    <label class="label" for="numbers">Numéros (séparés par virgule, espace ou retour à la ligne)</label>
    <textarea id="numbers" class="input numbers" rows="3" bind:value={form.numbers} placeholder="22890000001, 22890000002"></textarea>
</div>
{#if tagItems.length}
    <div>
        <p class="label tags-label"><Tag class="w-3 h-3" /> Ou des groupes de contacts (tags)</p>
        <ChipFilter items={tagItems} bind:selected={form.selectedTags} multiple />
    </div>
{/if}
<p class="summary">
    ≈ {form.recipientsCount} destinataire(s). Variables disponibles : <code class="kbd">{"{{name}}"}</code>
    <code class="kbd">{"{{phone}}"}</code>
</p>

<style lang="postcss" src="./BroadcastRecipients.css"></style>
