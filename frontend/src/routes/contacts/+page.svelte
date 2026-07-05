<script lang="ts">
    import { onMount } from "svelte";
    import { listContacts, createContact, deleteContact } from "$lib/api";
    import { addToast } from "$lib/stores";
    import { Plus, Trash2, User, Phone, Search, HelpCircle } from "lucide-svelte";
    import Skeleton from "$lib/components/Skeleton.svelte";
    import HelpDrawer from "$lib/components/HelpDrawer.svelte";

    let contacts = $state<any[]>([]);
    let loading = $state(true);
    let search = $state("");
    let showForm = $state(false);
    let newName = $state("");
    let newPhone = $state("");
    let adding = $state(false);
    let showHelp = $state(false);

    onMount(() => load());

    async function load() {
        loading = true;
        try {
            const res = await listContacts();
            contacts = res.contacts;
        } catch (e: any) {
            addToast(e.message, "error");
        }
        loading = false;
    }

    async function addContact() {
        const phone = newPhone.replace(/[^0-9]/g, "");
        if (!newName.trim() || !phone) {
            addToast("Nom et numéro requis", "error");
            return;
        }
        if (phone.length < 8) {
            addToast("Numéro trop court (min 8 chiffres)", "error");
            return;
        }
        adding = true;
        try {
            await createContact(newName.trim(), phone);
            addToast("Contact ajouté", "success");
            newName = "";
            newPhone = "";
            showForm = false;
            await load();
        } catch (e: any) {
            addToast(e.message, "error");
        }
        adding = false;
    }

    async function removeContact(id: string) {
        try {
            await deleteContact(id);
            addToast("Contact supprimé", "info");
            await load();
        } catch (e: any) {
            addToast(e.message, "error");
        }
    }

    const filtered = $derived(
        search
            ? contacts.filter(
                    (c) =>
                        c.name.toLowerCase().includes(search.toLowerCase()) ||
                        c.phone.includes(search),
                )
            : contacts,
    );
</script>

<div class="w-full">
    <div class="flex items-center justify-between mb-1">
        <h2 class="text-lg font-semibold text-warm-text">Contacts</h2>
        <div class="flex items-center gap-2">
            <button
                onclick={() => (showHelp = true)}
                class="flex items-center gap-1.5 px-3 py-1.5 text-xs text-warm-muted hover:text-warm-text border border-warm-border rounded-lg hover:bg-white transition-colors"
                title="Aide"
            >
                <HelpCircle class="w-3.5 h-3.5" />
            </button>
            <button
                onclick={() => (showForm = !showForm)}
                class="flex items-center gap-1 text-xs text-forest hover:text-sage font-medium transition-colors"
            >
                <Plus class="w-3.5 h-3.5" />
                Ajouter
            </button>
        </div>
    </div>
    <p class="text-sm text-warm-muted mb-6">
        {contacts.length} contact{contacts.length !== 1 ? "s" : ""}
    </p>

    {#if showForm}
        <div class="bg-white rounded-xl border border-warm-border p-5 mb-6">
            <div class="space-y-3">
                <div>
                    <label for="name" class="block text-xs text-warm-muted mb-1">Nom</label>
                    <input
                        id="name"
                        type="text"
                        bind:value={newName}
                        placeholder="Alice"
                        class="w-full px-3 py-2 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                    />
                </div>
                <div>
                    <label for="phone" class="block text-xs text-warm-muted mb-1">Numéro WhatsApp</label>
                    <input
                        id="phone"
                        type="tel"
                        bind:value={newPhone}
                        placeholder="22890123456"
                        class="w-full px-3 py-2 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
                    />
                </div>
                <div class="flex gap-2">
                    <button
                        onclick={addContact}
                        disabled={adding || !newName.trim() || !newPhone.trim()}
                        class="px-4 py-2 bg-forest text-white text-xs font-medium rounded-lg hover:bg-sage disabled:opacity-40 transition-colors"
                    >
                        {adding ? "Ajout..." : "Ajouter"}
                    </button>
                    <button
                        onclick={() => { showForm = false; newName = ""; newPhone = ""; }}
                        class="px-4 py-2 text-xs text-warm-muted border border-warm-border rounded-lg hover:bg-white transition-colors"
                    >
                        Annuler
                    </button>
                </div>
            </div>
        </div>
    {/if}

    <!-- Search -->
    <div class="relative mb-4">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-muted" />
        <input
            type="text"
            bind:value={search}
            placeholder="Rechercher un contact..."
            class="w-full pl-9 pr-3 py-2 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
        />
    </div>

    <!-- List -->
    <div class="bg-white rounded-xl border border-warm-border">
        {#if loading}
            <div class="divide-y divide-warm-border">
                {#each { length: 4 } as _}
                    <div class="px-5 py-3.5 flex items-center justify-between">
                        <div class="space-y-1.5">
                            <Skeleton width="120px" height="16px" />
                            <Skeleton width="100px" height="12px" />
                        </div>
                        <Skeleton width="20px" height="20px" class="rounded" />
                    </div>
                {/each}
            </div>
        {:else if filtered.length === 0}
            <div class="p-8 text-center text-sm text-warm-muted">
                {search ? "Aucun contact trouvé" : "Aucun contact. Ajoutez-en un !"}
            </div>
        {:else}
            <div class="divide-y divide-warm-border">
                {#each filtered as contact}
                    <div class="px-5 py-3.5 flex items-center justify-between">
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2">
                                <User class="w-4 h-4 text-warm-muted shrink-0" />
                                <span class="text-sm font-medium text-warm-text">{contact.name}</span>
                            </div>
                            <div class="flex items-center gap-1.5 mt-1 ml-6">
                                <Phone class="w-3 h-3 text-warm-muted" />
                                <span class="text-xs text-warm-muted">+{contact.phone}</span>
                            </div>
                        </div>
                        <button
                            onclick={() => removeContact(contact.id)}
                            class="p-1.5 text-warm-muted hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                            title="Supprimer"
                        >
                            <Trash2 class="w-4 h-4" />
                        </button>
                    </div>
                {/each}
            </div>
        {/if}
    </div>

    <HelpDrawer
        open={showHelp}
        title="Aide - Contacts"
        steps={[
            "Cliquez 'Ajouter' pour créer un nouveau contact (nom + numéro WhatsApp)",
            "Utilisez la barre de recherche pour filtrer vos contacts par nom ou numéro",
            "Cliquez sur l'icône poubelle pour supprimer un contact",
            "Les contacts sont utilisables depuis la page Messages pour envoyer des messages",
        ]}
        tips={[
            "Le numéro doit être au format international (ex: 22890123456), sans le +",
            "La recherche filtre à la fois sur le nom et le numéro",
            "Pas de limite de contacts - ajoutez-en autant que nécessaire",
        ]}
        shortcuts={[
            { key: "Ctrl+7", label: "Aller aux Contacts" },
        ]}
        onClose={() => (showHelp = false)}
    />
</div>
