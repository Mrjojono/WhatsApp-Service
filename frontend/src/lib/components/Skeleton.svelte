<script lang="ts">
    let { class: className = "", width = "100%", height = "20px" }: { class?: string; width?: string; height?: string } = $props();
</script>

<div class="animate-pulse bg-warm-border/60 rounded-md {className}" style="width: {width}; height: {height}"></div>
