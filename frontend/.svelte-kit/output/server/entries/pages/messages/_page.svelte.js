import { d as ensure_array_like, e as escape_html, f as attr } from "../../../chunks/index.js";
import "../../../chunks/stores.js";
import { S as Skeleton } from "../../../chunks/Skeleton.js";
import { R as Refresh_cw } from "../../../chunks/refresh-cw.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let to = "";
    let text = "";
    let sessions = [];
    let selectedSession = "";
    $$renderer2.push(`<div class="w-full"><h2 class="text-lg font-semibold text-warm-text mb-1">Messages</h2> <p class="text-sm text-warm-muted mb-6">Envoyer et consulter les messages</p> <div class="bg-white rounded-xl border border-warm-border p-5 mb-6"><h3 class="text-sm font-medium text-warm-text mb-4">Envoyer un message</h3> <div class="space-y-3"><div><label for="session" class="block text-xs text-warm-muted mb-1.5">Session WhatsApp</label> `);
    $$renderer2.select(
      {
        id: "session",
        value: selectedSession,
        class: "w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "" }, ($$renderer4) => {
          $$renderer4.push(`Auto (première session connectée)`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array = ensure_array_like(sessions);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let s = each_array[$$index];
          $$renderer3.option({ value: s.sessionId, disabled: s.status !== "connected" }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(s.sessionId)}
                            ${escape_html(s.status === "connected" ? "(Connectée)" : s.status === "connecting" ? "(En attente)" : "(Déconnectée)")}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(`</div> <div><label for="to" class="block text-xs text-warm-muted mb-1.5">Numéro du destinataire</label> <input id="to" type="tel"${attr("value", to)} placeholder="22890123456" class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white"/></div> <div><label for="text" class="block text-xs text-warm-muted mb-1.5">Message</label> <textarea id="text" placeholder="Votre message..." rows="3" class="w-full px-3.5 py-2.5 border border-warm-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage bg-white resize-none">`);
    const $$body = escape_html(text);
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea></div> <button${attr("disabled", !to.trim() || !text.trim(), true)} class="px-5 py-2.5 bg-forest text-white text-sm font-medium rounded-lg hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors">${escape_html("Envoyer")}</button></div></div> <div class="bg-white rounded-xl border border-warm-border"><div class="px-5 py-3 border-b border-warm-border flex items-center justify-between"><span class="text-sm font-medium text-warm-text">Historique</span> <button class="text-xs text-warm-muted hover:text-warm-text">`);
    Refresh_cw($$renderer2, { class: "w-3.5 h-3.5 inline" });
    $$renderer2.push(`<!----></button></div> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="divide-y divide-warm-border"><!--[-->`);
      const each_array_1 = ensure_array_like({ length: 4 });
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        each_array_1[$$index_1];
        $$renderer2.push(`<div class="px-5 py-3 space-y-2"><div class="flex items-center justify-between">`);
        Skeleton($$renderer2, { width: "100px", height: "14px" });
        $$renderer2.push(`<!----> `);
        Skeleton($$renderer2, { width: "80px", height: "14px" });
        $$renderer2.push(`<!----></div> `);
        Skeleton($$renderer2, { width: "80%", height: "14px" });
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
