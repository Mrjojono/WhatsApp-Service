import "clsx";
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
    $$renderer2.push(`<div class="w-full"><h2 class="text-lg font-semibold text-warm-text mb-1">Paramètres</h2> <p class="text-sm text-warm-muted mb-6">Configuration du service</p> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="space-y-4"><div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">`);
      Skeleton($$renderer2, { width: "160px", height: "20px" });
      $$renderer2.push(`<!----> `);
      Skeleton($$renderer2, { width: "240px", height: "14px" });
      $$renderer2.push(`<!----></div> <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">`);
      Skeleton($$renderer2, { width: "120px", height: "20px" });
      $$renderer2.push(`<!----> `);
      Skeleton($$renderer2, { width: "100%", height: "60px" });
      $$renderer2.push(`<!----></div></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
