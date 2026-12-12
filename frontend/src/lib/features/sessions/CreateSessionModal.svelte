<script lang="ts">
    /** Modale « Connecter un numero » : nom + methode de liaison. */
    import type { Session } from "$lib/api/types";
    import { Modal, Segmented, type SegmentOption } from "$lib/components/ui";
    import { CreateSessionForm, type LinkMethod } from "./create-session.svelte";

    let { open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (s: Session) => void } = $props();

    const form = new CreateSessionForm();
    const methods: SegmentOption<LinkMethod>[] = [
        { id: "qr", label: "QR code" },
        { id: "pairing", label: "Code d'appairage" },
    ];

    async function submit(e: SubmitEvent) {
        e.preventDefault();
        const session = await form.submit();
        if (session) onCreated(session);
    }
</script>

<Modal {open} title="Connecter un numéro WhatsApp" {onClose}>
    <form id="create-session" class="form" onsubmit={submit}>
        <div>
            <label class="label" for="sname">Nom de la session</label>
            <input id="sname" class="input" bind:value={form.name} placeholder="Ex : Support, Ventes…" maxlength="60" />
        </div>
        <Segmented options={methods} bind:value={form.method} stretch />
        {#if form.method === "pairing"}
            <div>
                <label class="label" for="pphone">Numéro du téléphone à lier</label>
                <input id="pphone" class="input" bind:value={form.pairingPhone} placeholder="22890123456" required />
                <p class="hint">Pratique si vous ne pouvez pas scanner : un code à 8 caractères s'affichera, à saisir dans WhatsApp.</p>
            </div>
        {:else}
            <p class="hint">Un QR code s'affichera : scannez-le depuis WhatsApp → Appareils connectés.</p>
        {/if}
    </form>
    {#snippet footer()}
        <button class="btn-secondary" onclick={onClose}>Annuler</button>
        <button class="btn-primary" type="submit" form="create-session" disabled={form.submitting || !form.valid}>
            {form.submitting ? "Création…" : "Continuer"}
        </button>
    {/snippet}
</Modal>
