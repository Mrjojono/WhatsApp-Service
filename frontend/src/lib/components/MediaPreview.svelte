<script lang="ts">
    /** Affiche un media authentifie (charge en blob avec la cle API). */
    import { onDestroy } from "svelte";
    import { Download, FileText } from "lucide-svelte";
    import { api } from "$lib/api";
    import { bytes } from "$lib/format";
    import type { Media } from "$lib/types";

    let { media }: { media: Media } = $props();
    let url = $state<string | null>(null);
    let failed = $state(false);

    const kind = $derived(media.mimeType.split("/")[0]);

    $effect(() => {
        if (kind === "image" || kind === "video" || kind === "audio") {
            api.media.blobUrl(media.id).then((u) => (url = u)).catch(() => (failed = true));
        }
    });
    onDestroy(() => url && URL.revokeObjectURL(url));

    async function download() {
        const u = url ?? (await api.media.blobUrl(media.id));
        const a = document.createElement("a");
        a.href = u;
        a.download = media.fileName ?? media.id;
        a.click();
    }
</script>

{#if failed}
    <p class="text-xs text-warm-muted italic">Média indisponible</p>
{:else if kind === "image" && url}
    <button type="button" onclick={() => window.open(url!, "_blank")} class="block">
        <img src={url} alt={media.fileName ?? "image"} class="rounded-lg max-h-64 max-w-full object-cover" />
    </button>
{:else if kind === "video" && url}
    <!-- svelte-ignore a11y_media_has_caption -->
    <video src={url} controls class="rounded-lg max-h-64 max-w-full"></video>
{:else if kind === "audio" && url}
    <audio src={url} controls class="max-w-full"></audio>
{:else if kind === "image" || kind === "video" || kind === "audio"}
    <div class="w-48 h-32 rounded-lg bg-subtle animate-pulse"></div>
{:else}
    <button type="button" onclick={download} class="flex items-center gap-2 px-3 py-2 rounded-lg bg-subtle hover:bg-warm-border/50 text-sm max-w-full">
        <FileText class="w-4 h-4 shrink-0" />
        <span class="truncate">{media.fileName ?? "Document"}</span>
        <span class="text-xs text-warm-muted shrink-0">{bytes(media.size)}</span>
        <Download class="w-3.5 h-3.5 shrink-0" />
    </button>
{/if}
