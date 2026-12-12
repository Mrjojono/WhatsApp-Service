<script lang="ts">
    /** Alerte : livraisons de webhook en echec sur 24 h. */
    import { base } from "$app/paths";
    import { AlertTriangle, Webhook } from "lucide-svelte";

    let { failed }: { failed: number } = $props();
</script>

<a href="{base}/webhooks" class="card alert">
    <span class="danger"><AlertTriangle class="icon" /></span>
    <span><b>{failed}</b> livraison(s) de webhook en échec ces dernières 24 h</span>
    <span class="end"><Webhook class="icon" /></span>
</a>

<style lang="postcss" src="./WebhookAlert.css"></style>
