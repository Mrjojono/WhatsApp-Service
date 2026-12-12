<script lang="ts">
    /** Tiroir contenant le formulaire d'envoi (message simple ou diffusion). */
    import { Drawer } from "$lib/components/ui";
    import Composer from "./composer/Composer.svelte";
    import type { ComposerMode } from "./composer/composer.svelte";

    let { mode, onClose, onSent }: { mode: ComposerMode | null; onClose: () => void; onSent: () => void } = $props();
</script>

<Drawer
    open={!!mode}
    title={mode === "broadcast" ? "Diffusion" : "Nouveau message"}
    subtitle={mode === "broadcast" ? "Un message personnalisé pour plusieurs destinataires" : ""}
    {onClose}
    wide
>
    {#if mode}
        {#key mode}<Composer {mode} {onSent} />{/key}
    {/if}
</Drawer>
