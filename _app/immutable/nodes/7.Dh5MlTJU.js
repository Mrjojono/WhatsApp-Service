import{p as G,c as oe,b as j,a as l,f as u}from"../chunks/grU0k2KE.js";import{e as D,c as P,i as Q}from"../chunks/BJWv2WbO.js";import{x as L,f as h,c as n,r as o,s as e,t as I,g as y,y as X,B as w,p as ne,$ as de,z as ie,V as le}from"../chunks/CRl5upV_.js";import{h as ce}from"../chunks/B97KxhUm.js";import{C as ue,s as ve}from"../chunks/BFcf5hYb.js";import{i as me}from"../chunks/DtwwVPI4.js";import{b as F}from"../chunks/BVnS-3Cd.js";import{g as Z,f as pe}from"../chunks/XcIOYKQr.js";import{M as fe}from"../chunks/BLAIh2Qr.js";import{C as _e}from"../chunks/CmxwaA3n.js";import{A as be}from"../chunks/kwtw5XVd.js";var he=u('<code class="kbd"> </code> ',1);function N(d,a){L(a,!0);let t=G(a,"separator",3,", ");var c=oe(),p=h(c);D(p,18,()=>a.values,v=>v,(v,_,g)=>{var b=he(),m=h(b),k=n(m,!0);o(m);var A=e(m,1,!0);I(()=>{j(k,_),j(A,y(g)<a.values.length-1?t():"")}),l(v,b)}),l(d,c),X()}var ge=u('<div class="sample svelte-xxrivk"><pre class="dark-code svelte-xxrivk"> </pre> <div class="copy svelte-xxrivk"><!></div></div>');function $(d,a){var t=ge(),c=n(t),p=n(c,!0);o(c);var v=e(c,2),_=n(v);ue(_,{get value(){return a.code}}),o(v),o(t),I(()=>j(p,a.code)),l(d,t)}var xe=u('<h1 class="h1 svelte-x2fdsu"> </h1>'),$e=u('<h2 class="h2 svelte-x2fdsu"> </h2>'),Se=u('<section class="section svelte-x2fdsu"><!> <!></section>');function S(d,a){let t=G(a,"main",3,!1);var c=Se(),p=n(c);{var v=b=>{var m=xe(),k=n(m,!0);o(m),I(()=>j(k,a.title)),l(b,m)},_=b=>{var m=$e(),k=n(m,!0);o(m),I(()=>j(k,a.title)),l(b,m)};me(p,b=>{t()?b(v):b(_,-1)})}var g=e(p,2);ve(g,()=>a.children),o(c),I(()=>P(c,"id",a.id)),l(d,c)}var Ee=u('<header class="header svelte-c0oo6t"><div class="inner svelte-c0oo6t"><a class="brand svelte-c0oo6t"><span class="logo svelte-c0oo6t"><!></span>WhatsApp Service</a> <span class="muted crumb svelte-c0oo6t">/ Documentation</span> <div class="spacer svelte-c0oo6t"></div> <a class="btn-ghost btn-sm"><!>Référence API</a> <a class="btn-primary btn-sm"><!>Dashboard</a></div></header>');function ke(d,a){L(a,!1),Q();var t=Ee(),c=n(t),p=n(c),v=n(p),_=n(v);fe(_,{class:"icon-lg"}),o(v),w(),o(p);var g=e(p,6),b=n(g);_e(b,{class:"icon-sm"}),w(),o(g);var m=e(g,2),k=n(m);be(k,{class:"icon-sm"}),w(),o(m),o(c),o(t),I(A=>{P(p,"href",`${F??""}/`),P(g,"href",A),P(m,"href",`${F??""}/dashboard`)},[()=>Z()]),l(d,t),X()}const Te=[{id:"demarrage",title:"Démarrage"},{id:"format",title:"Format des réponses"},{id:"auth",title:"Authentification"},{id:"sessions",title:"Sessions"},{id:"envoi",title:"Envoyer un message"},{id:"medias",title:"Médias"},{id:"diffusion",title:"Diffusion"},{id:"reception",title:"Recevoir (webhooks)"},{id:"temps-reel",title:"Temps réel (SSE)"},{id:"suivi",title:"Consommation & audit"},{id:"cli",title:"CLI"},{id:"erreurs",title:"Erreurs & limites"}],we=["created","connecting","qr_required","connected","reconnecting","disconnected","failed"],je=["queued","processing","sent","delivered","read"],Ie=["message.received","message.status","message.failed","message.reaction","session.connected","session.disconnected","session.qr_updated","session.status"],ye=[["400","VALIDATION_ERROR","Requête invalide (détails par champ dans error.details)"],["401","UNAUTHORIZED · API_KEY_EXPIRED","Clé absente, invalide ou expirée"],["403","TENANT_SUSPENDED · ADMIN_ONLY","Tenant suspendu ou route réservée à l'administrateur"],["404","NOT_FOUND","Ressource introuvable (ou appartenant à un autre tenant)"],["409","SESSION_NOT_CONNECTED · CONFLICT","Aucune session connectée, ou état incompatible (message déjà envoyé…)"],["429","RATE_LIMITED · LIMIT_REACHED","Trop de requêtes (en-têtes x-ratelimit-*) ou limite du tenant atteinte"],["500","INTERNAL_ERROR","Erreur interne : communiquez le requestId"]];function Ae(d){const a='-H "X-API-Key: sk_live_..."',t='-H "Content-Type: application/json"';return{envelope:`// Succes
{ "success": true, "data": { ... }, "meta": { "page": 1, "total": 42, "totalPages": 3 } }

// Erreur
{ "success": false, "error": { "code": "SESSION_NOT_CONNECTED", "message": "...", "requestId": "req_..." } }`,auth:`curl ${d}/api/v1/me ${a}`,session:`# 1. Creer la session (la liaison demarre aussitot ; "connect": false pour differer)
curl -X POST ${d}/api/v1/sessions ${a} ${t} -d '{"name":"Support"}'

# 2. Recuperer le QR code (data URL PNG dans data.qrCode, renouvele toutes les ~20 s)
curl ${d}/api/v1/sessions/<id>/qr ${a}

# Variante sans QR : code d'appairage
curl -X POST ${d}/api/v1/sessions ${a} ${t} -d '{"name":"Support","pairingPhone":"22890123456"}'`,send:`curl -X POST ${d}/api/v1/messages ${a} ${t} \\
  -H "Idempotency-Key: commande-1234" -d '{
    "to": "22890123456",
    "text": "Bonjour ! Votre commande est prete."
  }'
# -> 202 { "success": true, "data": { "id": "...", "status": "queued" }, "meta": { "duplicate": false } }`,buttons:`{
  "to": "22890123456",
  "text": "Confirmez-vous le rendez-vous ?",
  "footer": "Cabinet Dupont",
  "buttons": [
    { "id": "oui", "text": "Oui" },
    { "id": "non", "text": "Non" },
    { "type": "cta_url", "text": "Voir le detail", "url": "https://exemple.com/rdv/42" }
  ]
}`,schedule:'{ "to": "22890123456", "text": "Rappel : RDV demain 9h", "scheduledAt": "2026-12-24T08:00:00Z" }',media:`# Upload puis envoi
curl -X POST ${d}/api/v1/media ${a} -F "file=@facture.pdf"
# -> { "success": true, "data": { "id": "med_..." } }

curl -X POST ${d}/api/v1/messages ${a} ${t} -d '{
    "to": "22890123456", "type": "document", "text": "Votre facture",
    "media": { "mediaId": "med_..." }
  }'

# Ou directement depuis une URL publique
{ "to": "22890123456", "type": "image", "media": { "url": "https://exemple.com/promo.jpg" } }`,broadcast:`curl -X POST ${d}/api/v1/messages/broadcast ${a} ${t} -d '{
    "tags": ["clients-vip"],
    "to": ["22890000001"],
    "text": "Bonjour {{name}}, -20% ce week-end !"
  }'
# -> { "success": true, "data": { "broadcastId": "...", "total": 42, "invalid": [] } }
# Suivi : GET /api/v1/broadcasts/<broadcastId>`,webhook:`POST https://votre-serveur/webhook
X-Webhook-Id: evt_...            (identique a chaque tentative : dedoublonnage)
X-Webhook-Event: message.received
X-Webhook-Timestamp: 1796990400
X-Webhook-Signature: v1=<HMAC-SHA256(secret, "timestamp.corps brut")>

{
  "id": "evt_...",
  "type": "message.received",
  "createdAt": "2026-12-11T12:00:00.000Z",
  "tenantId": "...",
  "data": {
    "sessionId": "...", "messageId": "...", "from": "22890123456",
    "type": "text", "text": "Bonjour", "pushName": "Ama", "media": null
  }
}`,verify:`import crypto from "node:crypto"

app.post("/webhook", express.raw({ type: "application/json" }), (req, res) => {
  const ts = req.get("X-Webhook-Timestamp") ?? ""
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return res.sendStatus(400) // anti-rejeu

  const expected = "v1=" + crypto.createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(\`\${ts}.\${req.body}\`).digest("hex")
  const received = req.get("X-Webhook-Signature") ?? ""
  if (expected.length !== received.length ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))) {
    return res.sendStatus(401)
  }
  const event = JSON.parse(req.body)
  // ... traitement idempotent : ignorer un event.id deja traite
  res.sendStatus(200)
})`,sse:`curl -N "${d}/api/v1/events?events=message.received,session.status" ${a}`,usage:`curl "${d}/api/v1/usage?from=2026-12-01T00:00:00Z" ${a}
curl "${d}/api/v1/audit-logs?action=api_key" ${a}`,cli:`npm run build && npm link     # installe la commande wsvc
wsvc login --url ${d}       # demande la cle et la memorise
wsvc sessions new Support        # QR code affiche dans le terminal
wsvc send 22890123456 "Bonjour"  # --image photo.jpg, --at "2026-12-24 09:00"...
wsvc chats ls                    # conversations
wsvc usage                       # consommation du mois
wsvc audit                       # journal d'audit
wsvc tail                        # evenements en direct
wsvc --help                      # toutes les commandes`}}var Oe=u('<li class="svelte-1rfutd7"><a class="item svelte-1rfutd7"> </a></li>'),Pe=u('<nav class="nav svelte-1rfutd7"><ul class="list svelte-1rfutd7"></ul></nav>');function Ce(d){var a=Pe(),t=n(a);D(t,5,()=>Te,c=>c.id,(c,p)=>{var v=Oe(),_=n(v),g=n(_,!0);o(_),o(v),I(()=>{P(_,"href",`#${y(p).id??""}`),j(g,y(p).title)}),l(c,v)}),o(t),o(a),l(d,a)}var qe=u(`<p class="muted svelte-1xmjmrw">WhatsApp Service relie des numéros WhatsApp (comme WhatsApp Web) et expose une API REST versionnée (<code class="kbd">/api/v1</code>) pour
                    envoyer et recevoir des messages. Trois étapes :</p> <ol class="steps svelte-1xmjmrw"><li class="svelte-1xmjmrw">Obtenir une <b>clé API</b> (créée par l'administrateur, page <i>Tenants</i> ou <i>Clés API</i>).</li> <li class="svelte-1xmjmrw">Créer une <b>session</b> et scanner le QR code avec le téléphone.</li> <li class="svelte-1xmjmrw">Envoyer des messages via l'API et recevoir les réponses par <b>webhook</b>.</li></ol> <p class="muted svelte-1xmjmrw">La référence complète (tous les champs, essais en direct) est sur <a class="link">/api-docs</a>.</p>`,1),Re=u('<p class="svelte-1xmjmrw">Toutes les réponses JSON ont la même enveloppe. Les listes paginées ajoutent <code class="kbd">meta</code>. Chaque réponse porte un en-tête <code class="kbd">X-Request-Id</code>, repris dans les erreurs pour faciliter le diagnostic. Les dates sont en ISO 8601 UTC.</p> <!>',1),Ne=u(`<p class="svelte-1xmjmrw">Chaque requête porte l'en-tête <code class="kbd">X-API-Key</code>. Une clé n'accède qu'aux données de son tenant. La clé administrateur peut agir
                    pour un tenant avec l'en-tête <code class="kbd">X-Tenant-Id</code> ; les routes <code class="kbd">/api/admin</code> lui sont réservées.</p> <!>`,1),De=u(`<p class="svelte-1xmjmrw">Une session = un numéro lié. Elle redémarre seule après un redémarrage du serveur et se reconnecte automatiquement en cas de coupure.
                    États : <!>. L'historique des changements est sur <code class="kbd">GET /sessions/:id/events</code>.</p> <!> <p class="muted svelte-1xmjmrw">Actions : <code class="kbd">POST /api/v1/sessions/:id/connect | disconnect | logout</code>, <code class="kbd">PATCH</code> pour renommer, <code class="kbd">DELETE</code> pour supprimer. <i>disconnect</i> garde la liaison, <i>logout</i> délie l'appareil. Les identifiants WhatsApp
                    sont chiffrés au repos et ne sont jamais renvoyés par l'API.</p>`,1),Le=u(`<p class="svelte-1xmjmrw">L'envoi est asynchrone : l'API répond <code class="kbd">202</code> avec le message en statut <code class="kbd">queued</code>, puis il passe par <!> (ou <code class="kbd">failed</code> après plusieurs tentatives). L'en-tête <code class="kbd">Idempotency-Key</code> permet de rejouer une requête sans doublon.</p> <!> <p class="svelte-1xmjmrw"><b>Boutons</b> : réponses rapides, liens, appel ou copie de code. Si l'appareil du destinataire ne les affiche pas, ils sont envoyés en texte numéroté.</p> <!> <p class="svelte-1xmjmrw"><b>Programmation</b> : ajoutez <code class="kbd">scheduledAt</code>. Annulation : <code class="kbd">POST /api/v1/messages/:id/cancel</code>.
                    Relance d'un échec : <code class="kbd">POST /api/v1/messages/:id/retry</code>.</p> <!>`,1),Xe=u(`<p class="svelte-1xmjmrw">Image, vidéo, audio (ou note vocale avec <code class="kbd">ptt: true</code>) et document. Taille max : 16 Mo par défaut. Les médias reçus sont
                    stockés et accessibles via <code class="kbd">media.url</code> (lien signé, valable 7 jours) dans les webhooks.</p> <!>`,1),We=u(`<p class="svelte-1xmjmrw">Un même message vers une liste de numéros, de contacts ou de tags (jusqu'à 1000). <code class="kbd"></code> et <code class="kbd"></code> sont remplacés pour chaque destinataire. Le débit est limité pour protéger le numéro.</p> <!>`,1),He=u(`<p class="svelte-1xmjmrw">Événements : <!>. Votre serveur doit répondre en 2xx sous 10 s ; sinon la livraison est réessayée (délai
                    croissant, 6 tentatives). L'historique est visible dans le dashboard et peut être rejoué.</p> <!> <p class="svelte-1xmjmrw">Vérifiez toujours la signature avec le <b>corps brut</b> et refusez les horodatages trop anciens :</p> <!>`,1),Ue=u('<p class="svelte-1xmjmrw">Alternative aux webhooks pour un client connecté en permanence : un flux Server-Sent Events avec les mêmes événements, au même format.</p> <!>',1),Be=u('<p class="svelte-1xmjmrw"><code class="kbd">GET /usage</code> renvoie les volumes de la période (mois en cours par défaut) et les limites du tenant. <code class="kbd">GET /audit-logs</code> liste les actions sensibles (clés, sessions, webhooks) avec leur auteur et leur IP.</p> <!>',1),Me=u('<p class="svelte-1xmjmrw">Toutes les fonctions du dashboard sont disponibles en ligne de commande. Ajoutez <code class="kbd">--json</code> pour une sortie exploitable dans des scripts.</p> <!>',1),Ve=u('<tr><td class="td mono"> </td><td class="td mono"> </td><td class="td"> </td></tr>'),ze=u('<p class="svelte-1xmjmrw">Chaque erreur porte un <code class="kbd">code</code> stable, à utiliser dans votre logique plutôt que le message.</p> <table class="data-table errors svelte-1xmjmrw"><tbody></tbody></table>',1),Ke=u('<div class="docs svelte-1xmjmrw"><!> <div class="layout svelte-1xmjmrw"><!> <article class="article svelte-1xmjmrw"><!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <!></article></div></div>');function os(d,a){L(a,!1);const t=Ae(pe());Q();var c=Ke();ce("1xmjmrw",i=>{ne(()=>{de.title="Documentation — WhatsApp Service"})});var p=n(c);ke(p,{});var v=e(p,2),_=n(v);Ce(_);var g=e(_,2),b=n(g);S(b,{id:"demarrage",title:"Documentation",main:!0,children:(i,E)=>{var s=qe(),r=e(h(s),4),x=e(n(r));w(),o(r),I(f=>P(x,"href",f),[()=>Z()]),l(i,s)},$$slots:{default:!0}});var m=e(b,2);S(m,{id:"format",title:"Format des réponses",children:(i,E)=>{var s=Re(),r=e(h(s),2);$(r,{get code(){return t.envelope}}),l(i,s)},$$slots:{default:!0}});var k=e(m,2);S(k,{id:"auth",title:"Authentification",children:(i,E)=>{var s=Ne(),r=e(h(s),2);$(r,{get code(){return t.auth}}),l(i,s)},$$slots:{default:!0}});var A=e(k,2);S(A,{id:"sessions",title:"Sessions",children:(i,E)=>{var s=De(),r=h(s),x=e(n(r));N(x,{get values(){return we}}),w(3),o(r);var f=e(r,2);$(f,{get code(){return t.session}}),w(2),l(i,s)},$$slots:{default:!0}});var W=e(A,2);S(W,{id:"envoi",title:"Envoyer un message",children:(i,E)=>{var s=Le(),r=h(s),x=e(n(r),5);N(x,{get values(){return je},separator:" → "}),w(5),o(r);var f=e(r,2);$(f,{get code(){return t.send}});var T=e(f,4);$(T,{get code(){return t.buttons}});var O=e(T,4);$(O,{get code(){return t.schedule}}),l(i,s)},$$slots:{default:!0}});var H=e(W,2);S(H,{id:"medias",title:"Médias",children:(i,E)=>{var s=Xe(),r=e(h(s),2);$(r,{get code(){return t.media}}),l(i,s)},$$slots:{default:!0}});var U=e(H,2);S(U,{id:"diffusion",title:"Diffusion",children:(i,E)=>{var s=We(),r=h(s),x=e(n(r));x.textContent="{{name}}";var f=e(x,2);f.textContent="{{phone}}",w(),o(r);var T=e(r,2);$(T,{get code(){return t.broadcast}}),l(i,s)},$$slots:{default:!0}});var B=e(U,2);S(B,{id:"reception",title:"Recevoir (webhooks)",children:(i,E)=>{var s=He(),r=h(s),x=e(n(r));N(x,{get values(){return Ie}}),w(),o(r);var f=e(r,2);$(f,{get code(){return t.webhook}});var T=e(f,4);$(T,{get code(){return t.verify}}),l(i,s)},$$slots:{default:!0}});var M=e(B,2);S(M,{id:"temps-reel",title:"Temps réel (SSE)",children:(i,E)=>{var s=Ue(),r=e(h(s),2);$(r,{get code(){return t.sse}}),l(i,s)},$$slots:{default:!0}});var V=e(M,2);S(V,{id:"suivi",title:"Consommation & audit",children:(i,E)=>{var s=Be(),r=e(h(s),2);$(r,{get code(){return t.usage}}),l(i,s)},$$slots:{default:!0}});var z=e(V,2);S(z,{id:"cli",title:"CLI",children:(i,E)=>{var s=Me(),r=e(h(s),2);$(r,{get code(){return t.cli}}),l(i,s)},$$slots:{default:!0}});var Y=e(z,2);S(Y,{id:"erreurs",title:"Erreurs & limites",children:(i,E)=>{var s=ze(),r=e(h(s),2),x=n(r);D(x,5,()=>ye,([f,T,O])=>f,(f,T)=>{var O=ie(()=>le(y(T),3));let J=()=>y(O)[0],ee=()=>y(O)[1],se=()=>y(O)[2];var C=Ve(),q=n(C),te=n(q,!0);o(q);var R=e(q),ae=n(R,!0);o(R);var K=e(R),re=n(K,!0);o(K),o(C),I(()=>{j(te,J()),j(ae,ee()),j(re,se())}),l(f,C)}),o(x),o(r),l(i,s)},$$slots:{default:!0}}),o(g),o(v),o(c),l(d,c),X()}export{os as component};
