<script lang="ts">
    /** Formulaire d'envoi. Logique : composer.svelte.ts ; chaque bloc du formulaire est un sous-composant. */
    import { onMount } from "svelte";
    import { FileUp, MapPin, MousePointerClick, Send, Type } from "lucide-svelte";
    import { Segmented, type SegmentOption } from "$lib/components/ui";
    import BroadcastRecipients from "./BroadcastRecipients.svelte";
    import ButtonsEditor from "./ButtonsEditor.svelte";
    import { ComposerForm, type ComposerMode, type ContentKind } from "./composer.svelte";
    import LocationFields from "./LocationFields.svelte";
    import MediaFields from "./MediaFields.svelte";
    import RecipientField from "./RecipientField.svelte";
    import SendOptions from "./SendOptions.svelte";

    let { mode = "single", to = "", onSent }: { mode?: ComposerMode; to?: string; onSent?: () => void } = $props();

    // svelte-ignore state_referenced_locally
    const form = new ComposerForm(mode, to);
    onMount(() => form.loadReferences());

    const kinds: SegmentOption<ContentKind>[] = [
        { id: "text", label: "Texte", icon: Type },
        { id: "media", label: "Média", icon: FileUp },
        { id: "location", label: "Lieu", icon: MapPin },
        { id: "buttons", label: "Boutons", icon: MousePointerClick },
    ];

    async function submit(e: SubmitEvent) {
        e.preventDefault();
        if (await form.submit()) onSent?.();
    }
</script>

<form class="composer" onsubmit={submit}>
    {#if mode === "single"}
        <RecipientField {form} />
    {:else}
        <BroadcastRecipients {form} />
    {/if}

    <Segmented options={kinds} bind:value={form.kind} stretch />

    {#if form.kind === "media"}<MediaFields {form} />{/if}
    {#if form.kind === "location"}<LocationFields {form} />{/if}

    {#if form.kind !== "location"}
        <div>
            <label class="label" for="text">{form.kind === "media" ? "Légende (optionnelle)" : "Message"}</label>
            <textarea id="text" class="input" rows="4" bind:value={form.text} placeholder="Votre message…" maxlength="4096"></textarea>
            <p class="counter">{form.text.length} / 4096</p>
        </div>
    {/if}

    {#if form.kind === "buttons"}<ButtonsEditor {form} />{/if}

    <SendOptions {form} />

    <button type="submit" class="btn-primary btn-block" disabled={!form.valid || form.sending}>
        <Send class="icon" />{form.submitLabel}
    </button>
</form>

<style lang="postcss" src="./Composer.css"></style>
