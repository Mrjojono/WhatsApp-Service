<script lang="ts">
    /** Sommaire lateral de la documentation. */
    import { DOC_SECTIONS } from "./examples";
</script>

<nav class="nav">
    <ul class="list">
        {#each DOC_SECTIONS as s (s.id)}
            <li><a href="#{s.id}" class="item">{s.title}</a></li>
        {/each}
    </ul>
</nav>

<style lang="postcss" src="./DocsNav.css"></style>
