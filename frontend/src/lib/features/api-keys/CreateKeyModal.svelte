<script lang="ts">
    /** Modale de creation de cle API (tenant au choix pour l'admin). */
    import { api } from "$lib/api";
    import type { Tenant } from "$lib/api/types";
    import { Modal } from "$lib/components/ui";
    import { auth } from "$lib/state";
    import type { NewKeyInput } from "./api-keys.svelte";

    let { open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (input: NewKeyInput) => void } = $props();

    let input = $state<NewKeyInput>({ label: "", tenantId: "", expiresAt: "" });
    let tenants = $state<Tenant[]>([]);

    $effect(() => {
        if (open) input = { label: "", tenantId: "", expiresAt: "" };
        if (open && auth.isAdmin) api.tenants.list().then((t) => (tenants = t.filter((x) => !x.isSystem))).catch(() => undefined);
    });
</script>

<Modal {open} title="Nouvelle clé API" {onClose}>
    <form
        id="key-form"
        class="form"
        onsubmit={(e) => {
            e.preventDefault();
            onCreate(input);
        }}
    >
        <div>
            <label class="label" for="klabel">Libellé</label>
            <input id="klabel" class="input" bind:value={input.label} required maxlength="100" placeholder="Ex : Site e-commerce, CRM…" />
        </div>
        {#if auth.isAdmin}
            <div>
                <label class="label" for="ktenant">Tenant</label>
                <select id="ktenant" class="input" bind:value={input.tenantId}>
                    <option value="">{auth.tenantName} (actuel)</option>
                    {#each tenants as t (t.id)}<option value={t.id}>{t.name}</option>{/each}
                </select>
            </div>
        {/if}
        <div>
            <label class="label" for="kexp">Expiration (optionnelle)</label>
            <input id="kexp" type="date" class="input" bind:value={input.expiresAt} />
        </div>
    </form>
    {#snippet footer()}
        <button class="btn-secondary" onclick={onClose}>Annuler</button>
        <button class="btn-primary" type="submit" form="key-form" disabled={!input.label.trim()}>Créer</button>
    {/snippet}
</Modal>
