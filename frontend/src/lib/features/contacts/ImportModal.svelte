<script lang="ts">
    /** Import de contacts depuis un fichier ou un texte CSV. */
    import { Modal } from "$lib/components/ui";

    let { open, onClose, onImport }: { open: boolean; onClose: () => void; onImport: (csv: string) => Promise<boolean> } = $props();

    let csv = $state("");
    let importing = $state(false);

    async function onFile(e: Event) {
        const file = (e.currentTarget as HTMLInputElement).files?.[0];
        if (file) csv = await file.text();
    }

    async function run() {
        importing = true;
        if (await onImport(csv)) csv = "";
        importing = false;
    }

    const example = "name,phone,tags\nAma,22890000001,client|vip\nKofi,22890000002,client";
</script>

<Modal {open} title="Importer des contacts" {onClose} size="lg">
    <div class="import">
        <p class="muted help">
            Format : <code class="kbd">nom,numéro,tags</code> (tags séparés par <code class="kbd">|</code>). L'en-tête est facultatif. Un numéro existant est mis à jour.
        </p>
        <input type="file" accept=".csv,text/csv,text/plain" class="file" onchange={onFile} />
        <textarea class="input csv" rows="8" bind:value={csv} placeholder={example}></textarea>
    </div>
    {#snippet footer()}
        <button class="btn-secondary" onclick={onClose}>Annuler</button>
        <button class="btn-primary" onclick={run} disabled={!csv.trim() || importing}>{importing ? "Import…" : "Importer"}</button>
    {/snippet}
</Modal>

<style lang="postcss" src="./ImportModal.css"></style>
