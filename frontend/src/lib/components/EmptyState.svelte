<script lang="ts">
    import type { Snippet } from "svelte";

    let { icon: Icon, title, text = "", children }: { icon: any; title: string; text?: string; children?: Snippet } = $props();
</script>

<div class="py-14 px-6 text-center">
    <div class="w-12 h-12 rounded-full bg-moss-light text-forest flex items-center justify-center mx-auto mb-4">
        <Icon class="w-5 h-5" />
    </div>
    <p class="text-sm font-medium text-warm-text">{title}</p>
    {#if text}<p class="text-sm text-warm-muted mt-1 max-w-sm mx-auto">{text}</p>{/if}
    {#if children}<div class="mt-4">{@render children()}</div>{/if}
</div>
