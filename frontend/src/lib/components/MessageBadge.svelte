<script lang="ts">
    let {
        status,
        direction = "outgoing",
    }: {
        status: string;
        direction?: "incoming" | "outgoing";
    } = $props();

    const colors: Record<string, string> = {
        sent: "bg-green-100 text-green-800",
        pending: "bg-blue-100 text-blue-800",
        failed: "bg-red-100 text-red-800",
        delivered: "bg-teal-100 text-teal-800",
        received: "bg-purple-100 text-purple-800",
    };

    const labels: Record<string, string> = {
        sent: "Envoyé",
        pending: "En attente",
        failed: "Échoué",
        delivered: "Délivré",
        received: "Reçu",
    };
</script>

<span
    class="text-xs px-1.5 py-0.5 rounded-full font-medium {colors[status] || 'bg-warm-border text-warm-muted'}"
>
    {labels[status] || status}
    {#if direction === "incoming"}
        ←
    {/if}
</span>
