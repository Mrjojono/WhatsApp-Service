<script lang="ts">
    /** Boutons interactifs (reponse rapide, lien, appel, copie) et pied de message. */
    import { Plus, Trash2 } from "lucide-svelte";
    import type { ComposerForm } from "./composer.svelte";

    let { form }: { form: ComposerForm } = $props();
</script>

<div class="editor">
    <p class="label">Boutons (WhatsApp peut les afficher en texte selon l'appareil)</p>
    {#each form.buttons as b, i (i)}
        <div class="row">
            <select class="input type" bind:value={b.type}>
                <option value={undefined}>Réponse</option>
                <option value="cta_url">Lien</option>
                <option value="cta_call">Appel</option>
                <option value="cta_copy">Copier</option>
            </select>
            <input class="input" placeholder="Libellé" bind:value={b.text} maxlength="25" />
            {#if b.type === "cta_url"}
                <input class="input" placeholder="https://…" bind:value={b.url} />
            {:else if b.type === "cta_call"}
                <input class="input" placeholder="+228…" bind:value={b.phoneNumber} />
            {:else if b.type === "cta_copy"}
                <input class="input" placeholder="Code" bind:value={b.copyCode} />
            {:else}
                <input class="input id" placeholder="id" bind:value={b.id} />
            {/if}
            <button type="button" class="icon-btn" onclick={() => form.removeButton(i)} aria-label="Supprimer"><Trash2 class="icon" /></button>
        </div>
    {/each}
    {#if form.canAddButton}
        <button type="button" class="btn-ghost btn-sm" onclick={() => form.addButton()}><Plus class="icon-sm" />Ajouter un bouton</button>
    {/if}
    <input class="input" placeholder="Pied de message (optionnel)" bind:value={form.footer} maxlength="60" />
</div>

<style lang="postcss" src="./ButtonsEditor.css"></style>
