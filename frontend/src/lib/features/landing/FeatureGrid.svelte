<script lang="ts">
    import { FEATURES } from "./content";
</script>

<section class="band">
    <div class="inner">
        <h2 class="title">Tout ce qu'il faut pour un usage pro</h2>
        <div class="grid-features">
            {#each FEATURES as f (f.title)}
                <div>
                    <span class="glyph"><f.icon class="icon-lg" /></span>
                    <h3 class="name">{f.title}</h3>
                    <p class="text">{f.text}</p>
                </div>
            {/each}
        </div>
    </div>
</section>

<style lang="postcss" src="./FeatureGrid.css"></style>
