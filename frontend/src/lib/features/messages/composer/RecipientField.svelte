<script lang="ts">
    /** Destinataire unique, avec suggestions de contacts. */
    import type { ComposerForm } from "./composer.svelte";

    let { form }: { form: ComposerForm } = $props();
</script>

<div class="field">
    <label class="label" for="to">Destinataire</label>
    <input id="to" class="input" placeholder="22890123456 ou nom d'un contact" bind:value={form.to} oninput={() => form.searchContacts(form.to)} autocomplete="off" />
    {#if form.suggestions.length}
        <div class="card dropdown">
            {#each form.suggestions as c (c.id)}
                <button type="button" class="option" onclick={() => form.pickContact(c)}>
                    <span>{c.name}</span><span class="phone">+{c.phone}</span>
                </button>
            {/each}
        </div>
    {/if}
</div>

<style lang="postcss" src="./RecipientField.css"></style>
