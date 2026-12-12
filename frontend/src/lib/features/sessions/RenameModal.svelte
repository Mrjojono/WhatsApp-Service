<script lang="ts">
    /** Renommer une session. */
    import type { Session } from "$lib/api/types";
    import { Modal } from "$lib/components/ui";

    let { session, onClose, onSave }: { session: Session | null; onClose: () => void; onSave: (s: Session, name: string) => void } = $props();

    let name = $state("");
    $effect(() => {
        name = session?.name ?? "";
    });

    function submit(e: SubmitEvent) {
        e.preventDefault();
        if (session && name.trim()) onSave(session, name.trim());
    }
</script>

<Modal open={!!session} title="Renommer la session" {onClose} size="sm">
    <form id="rename-session" onsubmit={submit}>
        <label class="label" for="rname">Nom</label>
        <input id="rname" class="input" bind:value={name} maxlength="60" required />
    </form>
    {#snippet footer()}
        <button class="btn-secondary" onclick={onClose}>Annuler</button>
        <button class="btn-primary" type="submit" form="rename-session" disabled={!name.trim()}>Enregistrer</button>
    {/snippet}
</Modal>
