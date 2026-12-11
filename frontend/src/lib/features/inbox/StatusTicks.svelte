<script lang="ts">
    /** Coches de statut d'un message envoye (style WhatsApp). */
    import { AlertCircle, Check, CheckCheck, Clock } from "lucide-svelte";
    import type { Message } from "$lib/api/types";

    let { message: m }: { message: Message } = $props();
</script>

{#if m.status === "read"}
    <span class="read"><CheckCheck class="icon-sm" /></span>
{:else if m.status === "delivered"}
    <CheckCheck class="icon-sm" />
{:else if m.status === "sent"}
    <Check class="icon-sm" />
{:else if m.status === "failed"}
    <span class="failed" title={m.error ?? ""}><AlertCircle class="icon-sm" /></span>
{:else}
    <Clock class="w-3 h-3" />
{/if}

<style lang="postcss" src="./StatusTicks.css"></style>
