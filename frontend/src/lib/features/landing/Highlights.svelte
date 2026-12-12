<script lang="ts">
    import { HIGHLIGHTS } from "./content";
</script>

<section class="highlights">
    {#each HIGHLIGHTS as h (h.title)}
        <div class="item">
            <span class="glyph"><h.icon class="icon-lg" /></span>
            <p class="text"><b>{h.title}</b><br /><span class="muted">{h.text}</span></p>
        </div>
    {/each}
</section>

<style lang="postcss" src="./Highlights.css"></style>
