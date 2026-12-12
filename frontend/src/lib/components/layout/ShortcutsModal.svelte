<script lang="ts">
    /** Aide des raccourcis clavier (touche « ? »). */
    import { Modal } from "$lib/components/ui";
    import { shell } from "./shell.svelte";
</script>

<Modal open={shell.showShortcuts} title="Raccourcis clavier" onClose={() => (shell.showShortcuts = false)} size="sm">
    <div class="list">
        {#each shell.nav.slice(0, 9) as item, i (item.href)}
            <div class="row"><span>{item.label}</span><kbd class="kbd">Ctrl+{i + 1}</kbd></div>
        {/each}
        <div class="row last"><span>Afficher cette aide</span><kbd class="kbd">?</kbd></div>
    </div>
</Modal>

<style lang="postcss" src="./ShortcutsModal.css"></style>
