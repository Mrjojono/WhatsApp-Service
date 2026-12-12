<script lang="ts">
    /** Bloc de chargement anime. */
    let { width = "100%", height = "20px" }: { width?: string; height?: string } = $props();
</script>

<div class="skeleton" style:width style:height></div>

<style lang="postcss" src="./Skeleton.css"></style>
