<script lang="ts">
    /** En-tete du fil : correspondant, retour (mobile), enregistrement en contact. */
    import { ArrowLeft, UserPlus } from "lucide-svelte";
    import { Avatar, Modal } from "$lib/components/ui";
    import type { InboxPage } from "./inbox.svelte";
    import { isGroupChat } from "./thread";

    let { page }: { page: InboxPage } = $props();

    let saveOpen = $state(false);
    let contactName = $state("");

    const chatId = $derived(page.selected ?? "");
    const group = $derived(isGroupChat(chatId));
    const canSave = $derived(!page.current?.contactName && !group);

    function openSave() {
        contactName = page.current?.pushName ?? "";
        saveOpen = true;
    }

    async function save(e: SubmitEvent) {
        e.preventDefault();
        await page.saveContact(contactName.trim());
        saveOpen = false;
    }
</script>

<header class="header">
    <button class="icon-btn back" onclick={() => page.close()} aria-label="Retour"><ArrowLeft class="icon" /></button>
    <Avatar name={page.title} {group} small />
    <div class="who">
        <p class="name">{page.title}</p>
        <p class="sub">{group ? chatId : `+${chatId}`}</p>
    </div>
    {#if canSave}
        <button class="btn-ghost btn-sm" onclick={openSave}><UserPlus class="icon-sm" />Enregistrer</button>
    {/if}
</header>

<Modal open={saveOpen} title="Enregistrer le contact" onClose={() => (saveOpen = false)} size="sm">
    <form id="save-contact" onsubmit={save}>
        <label class="label" for="contact-name">Nom du contact</label>
        <input id="contact-name" class="input" bind:value={contactName} maxlength="100" required />
    </form>
    {#snippet footer()}
        <button class="btn-secondary" onclick={() => (saveOpen = false)}>Annuler</button>
        <button class="btn-primary" type="submit" form="save-contact" disabled={!contactName.trim() || page.savingContact}>Enregistrer</button>
    {/snippet}
</Modal>

<style lang="postcss" src="./ThreadHeader.css"></style>
