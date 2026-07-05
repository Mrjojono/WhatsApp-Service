<script lang="ts">
    import { searchContacts } from "$lib/api";
    import { User, Phone, X } from "lucide-svelte";

    let {
        onSelect,
    }: {
        onSelect: (name: string, phone: string) => void;
    } = $props();

    let open = $state(false);
    let contacts = $state<any[]>([]);
    let q = $state("");
    let selected = $state<{ name: string; phone: string } | null>(null);
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    function handleInput() {
        if (debounceTimer) clearTimeout(debounceTimer);
        if (!q.trim()) {
            contacts = [];
            return;
        }
        debounceTimer = setTimeout(async () => {
            const res = await searchContacts(q);
            contacts = res.contacts;
            open = true;
        }, 250);
    }

    function pick(c: any) {
        selected = { name: c.name, phone: c.phone };
        onSelect(c.name, c.phone);
        q = "";
        contacts = [];
        open = false;
    }

    function clear() {
        selected = null;
        onSelect("", "");
    }

    function onBlur() {
        setTimeout(() => {
            open = false;
        }, 300);
    }
</script>

<div class="relative">
    {#if selected}
        <div class="flex items-center gap-2 px-3 py-2 border border-sage bg-sage/5 rounded-lg text-sm">
            <User class="w-3.5 h-3.5 text-sage shrink-0" />
            <span class="font-medium text-warm-text flex-1 truncate">{selected.name}</span>
            <span class="text-xs text-warm-muted">+{selected.phone}</span>
            <button
                onclick={clear}
                class="p-0.5 rounded hover:bg-warm-border/50 transition-colors"
                title="Enlever"
            >
                <X class="w-3.5 h-3.5 text-warm-muted" />
            </button>
        </div>
    {:else}
        <div class="relative">
            <Phone class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-warm-muted pointer-events-none" />
            <input
                type="text"
                bind:value={q}
                oninput={handleInput}
                onfocus={() => { if (contacts.length > 0) open = true; }}
                onblur={onBlur}
                placeholder="Chercher un contact..."
                class="w-full pl-9 pr-3 py-2 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
            />
        </div>
    {/if}

    {#if open && contacts.length > 0}
        <div
            class="absolute top-full mt-1 left-0 right-0 bg-white border border-warm-border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto"
        >
            {#each contacts as c}
                <button
                    onclick={() => pick(c)}
                    class="w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-[#F5F3EE] transition-colors"
                >
                    <User class="w-3.5 h-3.5 text-warm-muted shrink-0" />
                    <span class="font-medium text-warm-text">{c.name}</span>
                    <span class="text-xs text-warm-muted ml-auto">+{c.phone}</span>
                </button>
            {/each}
        </div>
    {/if}
</div>
