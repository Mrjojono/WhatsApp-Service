<script lang="ts">
    /** Zone de reponse : texte (Entree pour envoyer) et piece jointe. */
    import { Paperclip, Send } from "lucide-svelte";
    import type { InboxPage } from "./inbox.svelte";

    let { page }: { page: InboxPage } = $props();

    function onKeydown(e: KeyboardEvent) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            page.send();
        }
    }

    function onFile(e: Event) {
        const input = e.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        if (file) page.attach(file);
        input.value = "";
    }
</script>

<form
    class="reply"
    onsubmit={(e) => {
        e.preventDefault();
        page.send();
    }}
>
    <label class="icon-btn attach" title="Joindre un fichier">
        <Paperclip class="icon" />
        <input type="file" class="file-input" onchange={onFile} />
    </label>
    <textarea
        class="input field"
        rows="1"
        placeholder="Écrire un message… (Entrée pour envoyer, Maj+Entrée pour un saut de ligne)"
        bind:value={page.reply}
        onkeydown={onKeydown}
    ></textarea>
    <button class="btn-primary send" type="submit" disabled={!page.reply.trim() || page.sending} aria-label="Envoyer"><Send class="icon" /></button>
</form>

<style lang="postcss" src="./ReplyBox.css"></style>
