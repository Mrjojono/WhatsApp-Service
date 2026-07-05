import "clsx";
import "../../chunks/stores.js";
import { S as Skeleton } from "../../chunks/Skeleton.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="max-w-4xl"><h2 class="text-lg font-semibold text-warm-text mb-1">Dashboard</h2> <p class="text-sm text-warm-muted mb-6">Aperçu du service WhatsApp</p> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="grid grid-cols-3 gap-4 mb-8"><div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">`);
      Skeleton($$renderer2, { width: "80px", height: "16px" });
      $$renderer2.push(`<!----> `);
      Skeleton($$renderer2, { width: "60px", height: "32px" });
      $$renderer2.push(`<!----> `);
      Skeleton($$renderer2, { width: "50px", height: "14px" });
      $$renderer2.push(`<!----></div> <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">`);
      Skeleton($$renderer2, { width: "80px", height: "16px" });
      $$renderer2.push(`<!----> `);
      Skeleton($$renderer2, { width: "60px", height: "32px" });
      $$renderer2.push(`<!----> `);
      Skeleton($$renderer2, { width: "50px", height: "14px" });
      $$renderer2.push(`<!----></div> <div class="bg-white rounded-xl border border-warm-border p-5 space-y-3">`);
      Skeleton($$renderer2, { width: "80px", height: "16px" });
      $$renderer2.push(`<!----> `);
      Skeleton($$renderer2, { width: "60px", height: "32px" });
      $$renderer2.push(`<!----> `);
      Skeleton($$renderer2, { width: "50px", height: "14px" });
      $$renderer2.push(`<!----></div></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
