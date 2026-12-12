<script lang="ts">
    /** Media a envoyer : fichier televerse ou URL, type d'envoi, note vocale. */
    import { FileUp, Link2, X } from "lucide-svelte";
    import { bytes } from "$lib/utils/format";
    import type { ComposerForm } from "./composer.svelte";

    let { form }: { form: ComposerForm } = $props();

    function onFile(e: Event) {
        const file = (e.currentTarget as HTMLInputElement).files?.[0];
        if (file) form.upload(file);
    }
</script>

<div class="media">
    <div class="sources">
        <button type="button" class="btn-sm" class:btn-secondary={form.mediaSource === "file"} class:btn-ghost={form.mediaSource !== "file"} onclick={() => (form.mediaSource = "file")}>
            <FileUp class="icon-sm" />Fichier
        </button>
        <button type="button" class="btn-sm" class:btn-secondary={form.mediaSource === "url"} class:btn-ghost={form.mediaSource !== "url"} onclick={() => (form.mediaSource = "url")}>
            <Link2 class="icon-sm" />URL
        </button>
    </div>

    {#if form.mediaSource === "url"}
        <input class="input" placeholder="https://exemple.com/photo.jpg" bind:value={form.mediaUrl} />
    {:else if form.uploaded}
        <div class="card file">
            <span class="file-name">{form.uploaded.fileName ?? form.uploaded.id} <span class="muted">{bytes(form.uploaded.size)}</span></span>
            <button type="button" class="icon-btn" onclick={() => (form.uploaded = null)} aria-label="Retirer"><X class="icon" /></button>
        </div>
    {:else}
        <label class="dropzone">
            <FileUp class="icon-lg" />
            {form.uploading ? "Envoi du fichier…" : "Choisir un fichier (max 16 Mo)"}
            <input type="file" class="hidden-input" onchange={onFile} disabled={form.uploading} />
        </label>
    {/if}

    <div class="form-grid">
        <div>
            <label class="label" for="mtype">Envoyer comme</label>
            <select id="mtype" class="input" bind:value={form.mediaType}>
                <option value="image">Image</option>
                <option value="video">Vidéo</option>
                <option value="audio">Audio</option>
                <option value="document">Document</option>
            </select>
        </div>
        {#if form.mediaType === "audio"}
            <label class="check voice"><input type="checkbox" bind:checked={form.ptt} /> Note vocale</label>
        {/if}
    </div>
</div>

<style lang="postcss" src="./MediaFields.css"></style>
