import { d as ensure_array_like, e as escape_html, f as attr } from "../../../chunks/index.js";
import "../../../chunks/stores.js";
import "@sveltejs/kit/internal";
import "../../../chunks/exports.js";
import "../../../chunks/utils2.js";
import "@sveltejs/kit/internal/server";
import "../../../chunks/root.js";
import "../../../chunks/state.svelte.js";
import { S as Skeleton } from "../../../chunks/Skeleton.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let keys = [];
    let tenants = [];
    let selectedTenant = "";
    let label = "";
    $$renderer2.push(`<div class="w-full"><h2 class="text-lg font-semibold text-warm-text mb-1">Clés API</h2> <p class="text-sm text-warm-muted mb-6">Générer et gérer les clés d'accès (admin)</p> <div class="bg-white rounded-xl border border-warm-border p-5 mb-6"><h3 class="text-sm font-medium text-warm-text mb-4">Générer une clé</h3> <div class="space-y-3"><div><label for="tenant-select" class="block text-xs text-warm-muted mb-1.5">Tenant</label> `);
    $$renderer2.select(
      {
        id: "tenant-select",
        value: selectedTenant,
        class: "w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "" }, ($$renderer4) => {
          $$renderer4.push(`Sélectionner un tenant...`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array = ensure_array_like(tenants);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let t = each_array[$$index];
          $$renderer3.option({ value: t.id }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(t.name)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(`</div> <div><label for="key-label" class="block text-xs text-warm-muted mb-1.5">Label (optionnel)</label> <input id="key-label" type="text"${attr("value", label)} placeholder="ex: luxora-prod" class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"/></div> <button${attr("disabled", !selectedTenant, true)} class="px-5 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors">${escape_html("Générer")}</button></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div class="bg-white rounded-xl border border-warm-border"><div class="px-5 py-3 border-b border-warm-border"><span class="text-sm font-medium text-warm-text">Clés (${escape_html(keys.length)})</span></div> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="divide-y divide-warm-border"><!--[-->`);
      const each_array_1 = ensure_array_like({ length: 3 });
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        each_array_1[$$index_1];
        $$renderer2.push(`<div class="px-5 py-3.5 flex items-center justify-between"><div class="space-y-2">`);
        Skeleton($$renderer2, { width: "120px", height: "16px" });
        $$renderer2.push(`<!----> `);
        Skeleton($$renderer2, { width: "180px", height: "12px" });
        $$renderer2.push(`<!----></div> `);
        Skeleton($$renderer2, { width: "60px", height: "24px", rounded: "full" });
        $$renderer2.push(`<!----></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
export {
  _page as default
};
