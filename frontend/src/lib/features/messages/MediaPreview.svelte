<script lang="ts">
    /** Apercu d'un media (image, video, audio) ou lien de telechargement (document). */
    import { Download, FileText } from "lucide-svelte";
    import type { Media } from "$lib/api/types";
    import { bytes } from "$lib/utils/format";
    import { MediaLoader, previewKind } from "./media-preview.svelte";

    let { media }: { media: Media } = $props();

    // svelte-ignore state_referenced_locally
    const loader = new MediaLoader(media);
    $effect(() => loader.load());

    const kind = $derived(previewKind(media.mimeType));
</script>

{#if loader.failed}
    <p class="unavailable">Média indisponible</p>
{:else if kind === "file"}
    <button type="button" onclick={() => loader.download()} class="file">
        <FileText class="icon" />
        <span class="name">{media.fileName ?? "Document"}</span>
        <span class="size">{bytes(media.size)}</span>
        <Download class="icon-sm" />
    </button>
{:else if !loader.url}
    <div class="placeholder"></div>
{:else if kind === "image"}
    <button type="button" onclick={() => window.open(loader.url!, "_blank")} class="image-btn">
        <img src={loader.url} alt={media.fileName ?? "image"} class="visual" />
    </button>
{:else if kind === "video"}
    <!-- svelte-ignore a11y_media_has_caption -->
    <video src={loader.url} controls class="visual"></video>
{:else}
    <audio src={loader.url} controls class="audio"></audio>
{/if}

<style lang="postcss" src="./MediaPreview.css"></style>
