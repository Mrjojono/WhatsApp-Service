import { f as attr, e as escape_html, d as ensure_array_like } from "../../../chunks/index.js";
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
    let tenants = [];
    let name = "";
    $$renderer2.push(`<div class="w-full"><h2 class="text-lg font-semibold text-warm-text mb-1">Tenants</h2> <p class="text-sm text-warm-muted mb-6">Gestion des clients (admin)</p> <div class="bg-white rounded-xl border border-warm-border p-5 mb-6"><h3 class="text-sm font-medium text-warm-text mb-3">Nouveau tenant</h3> <div class="flex gap-3"><input type="text"${attr("value", name)} placeholder="Nom du tenant" class="flex-1 px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"/> <button${attr("disabled", !name.trim(), true)} class="px-5 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors">${escape_html("Créer")}</button></div></div> <div class="bg-white rounded-xl border border-warm-border"><div class="px-5 py-3 border-b border-warm-border"><span class="text-sm font-medium text-warm-text">Tenants (${escape_html(tenants.length)})</span></div> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="divide-y divide-warm-border"><!--[-->`);
      const each_array = ensure_array_like({ length: 3 });
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        each_array[$$index];
        $$renderer2.push(`<div class="px-5 py-3.5 flex items-center justify-between"><div class="space-y-2">`);
        Skeleton($$renderer2, { width: "120px", height: "16px" });
        $$renderer2.push(`<!----> `);
        Skeleton($$renderer2, { width: "200px", height: "12px" });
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
