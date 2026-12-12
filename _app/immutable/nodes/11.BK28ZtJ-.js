var Q=r=>{throw TypeError(r)};var X=(r,e,t)=>e.has(r)||Q("Cannot "+t);var I=(r,e,t)=>(X(r,e,"read from private field"),t?t.call(r):e.get(r)),R=(r,e,t)=>e.has(r)?Q("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(r):e.set(r,t);import{l as Y,s as Z,c as ee,a as b,d as F,e as j,f as k,b as _}from"../chunks/B6xaQNxY.js";import{I as te,s as se,i as T,e as ae,b as z,c as U}from"../chunks/CioHqiH1.js";import{f as G,x as D,t as C,y as M,c as s,s as n,r as a,B as g,a as V,g as L,b as q,w as re,z as oe,V as ne}from"../chunks/D5_gLCKy.js";import{b as ce}from"../chunks/9UMGP56B.js";import"../chunks/2OjofENq.js";import{P as ie}from"../chunks/KNYiKoao.js";import{d as de,f as le,g as ve}from"../chunks/8qtKwh8o.js";import{i as me}from"../chunks/CHuW1TFR.js";import{a as $}from"../chunks/BO-MhVkP.js";import{L as pe}from"../chunks/DHphcd1B.js";import{C as ue}from"../chunks/In4ekNKo.js";import{a as E}from"../chunks/BH0IaU9U.js";import{c as fe}from"../chunks/BDqgWGh-.js";import{T as he}from"../chunks/BwW3802z.js";import{o as _e}from"../chunks/DKFmr4Of.js";import{S as be,M as ge,t as w,B as ke}from"../chunks/XSiIWMm2.js";import{C as xe}from"../chunks/Bww8VuES.js";function ye(r,e){const t=Y(e,["children","$$slots","$$events","$$legacy"]);/**
 * @license lucide-svelte v1.0.1 - ISC
 *
 * ISC License
 *
 * Copyright (c) 2026 Lucide Icons and Contributors
 *
 * Permission to use, copy, modify, and/or distribute this software for any
 * purpose with or without fee is hereby granted, provided that the above
 * copyright notice and this permission notice appear in all copies.
 *
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
 * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
 * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
 * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
 * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
 * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
 * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 *
 * ---
 *
 * The following Lucide icons are derived from the Feather project:
 *
 * airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out
 *
 * The MIT License (MIT) (for the icons listed above)
 *
 * Copyright (c) 2013-present Cole Bemis
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 */const c=[["rect",{width:"20",height:"8",x:"2",y:"2",rx:"2",ry:"2"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2",ry:"2"}],["line",{x1:"6",x2:"6.01",y1:"6",y2:"6"}],["line",{x1:"6",x2:"6.01",y1:"18",y2:"18"}]];te(r,Z({name:"server"},()=>t,{get iconNode(){return c},children:(o,d)=>{var l=ee(),i=G(l);se(i,e,"default",{}),b(o,l)},$$slots:{default:!0}}))}var $e=k("<dt>Sessions max</dt><dd> </dd>",1),we=k('<section class="card card-body block svelte-pppou"><h2 class="section-title svelte-pppou">Compte</h2> <dl class="props svelte-pppou"><dt>Tenant</dt><dd> </dd> <dt>Identifiant</dt><dd class="mono"> </dd> <dt>Rôle</dt><dd> </dd> <!></dl> <button class="btn-secondary btn-sm svelte-pppou"><!>Se déconnecter</button></section>');function Ce(r,e){D(e,!1);function t(){$.logout(),de("Déconnecté")}T();var c=we(),o=n(s(c),2),d=n(s(o)),l=s(d,!0);a(d);var i=n(d,3),f=s(i,!0);a(i);var v=n(i,3),x=s(v,!0);a(v);var S=n(v,2);{var m=p=>{var u=$e(),P=n(G(u)),A=s(P,!0);a(P),C(()=>_(A,$.me.tenant.maxSessions)),b(p,u)};me(S,p=>{var u;((u=$.me)==null?void 0:u.tenant.maxSessions)!=null&&p(m)})}a(o);var h=n(o,2),y=s(h);pe(y,{class:"icon-sm"}),g(),a(h),a(c),C(()=>{var p;_(l,$.tenantName),_(f,(p=$.me)==null?void 0:p.tenant.id),_(x,$.isAdmin?"Administrateur":"Tenant")}),j("click",h,t),b(r,c),M()}F(["click"]);const J=le;var B,O;class Se{constructor(){R(this,B,V(null));R(this,O,V(re({})))}get uptime(){return L(I(this,B))}set uptime(e){q(I(this,B),e,!0)}get checks(){return L(I(this,O))}set checks(e){q(I(this,O),e,!0)}get uptimeLabel(){return this.uptime===null?"—":fe(this.uptime)}async load(){const[e,t]=await Promise.all([E.health().catch(()=>null),E.ready().catch(()=>null)]);this.uptime=(e==null?void 0:e.uptime)??null,this.checks=(t==null?void 0:t.checks)??{}}}B=new WeakMap,O=new WeakMap;var Pe=k('<section class="card card-body block svelte-12i11n5"><h2 class="section-title title-icon svelte-12i11n5"><!>Ligne de commande</h2> <p class="muted text svelte-12i11n5">Le CLI <code class="kbd">wsvc</code> donne accès à tout le service depuis un terminal (sessions, envoi, suivi en direct…).</p> <!></section>');function Ae(r,e){D(e,!1);const t=`wsvc login --url ${J()}
wsvc sessions new Support   # affiche le QR code dans le terminal
wsvc send 22890123456 "Bonjour !"
wsvc tail                   # evenements en direct`;T();var c=Pe(),o=s(c),d=s(o);he(d,{class:"icon"}),g(),a(o);var l=n(o,4);ue(l,{get code(){return t}}),a(c),b(r,c),M()}var Ie=k('<dt class="name svelte-16of2d2"> </dt> <dd> </dd>',1),Le=k('<section class="card card-body block svelte-16of2d2"><h2 class="section-title title-icon svelte-16of2d2"><!>État du service</h2> <dl class="props svelte-16of2d2"><dt>API</dt><dd class="mono"> </dd> <dt>Disponibilité</dt><dd> </dd> <!></dl></section>');function Be(r,e){D(e,!1);const t=new Se;_e(()=>t.load()),T();var c=Le(),o=s(c),d=s(o);ye(d,{class:"icon"}),g(),a(o);var l=n(o,2),i=n(s(l)),f=s(i,!0);a(i);var v=n(i,3),x=s(v,!0);a(v);var S=n(v,2);ae(S,1,()=>Object.entries(t.checks),([m,h])=>m,(m,h)=>{var y=oe(()=>ne(L(h),2));let p=()=>L(y)[0],u=()=>L(y)[1];var P=Ie(),A=G(P),K=s(A,!0);a(A);var N=n(A,2);let H;var W=s(N,!0);a(N),C(()=>{_(K,p()),H=z(N,1,"svelte-16of2d2",null,H,{ok:u()==="ok",ko:u()!=="ok"}),_(W,u()==="ok"?"Opérationnel":u())}),b(m,P)}),a(l),a(c),C(m=>{_(f,m),_(x,t.uptimeLabel)},[()=>J()]),b(r,c),M()}var Oe=k('<section class="card card-body block svelte-1a3lfh0"><h2 class="section-title svelte-1a3lfh0">Apparence</h2> <div class="row svelte-1a3lfh0"><button><!>Clair</button> <button><!>Sombre</button></div></section>');function Te(r,e){D(e,!1),T();var t=Oe(),c=n(s(t),2),o=s(c);let d;var l=s(o);be(l,{class:"icon-sm"}),g(),a(o);var i=n(o,2);let f;var v=s(i);ge(v,{class:"icon-sm"}),g(),a(i),a(c),a(t),C(()=>{d=z(o,1,"btn-sm",null,d,{"btn-primary":!w.dark,"btn-secondary":w.dark}),f=z(i,1,"btn-sm",null,f,{"btn-primary":w.dark,"btn-secondary":!w.dark})}),j("click",o,()=>w.set(!1)),j("click",i,()=>w.set(!0)),b(r,t),M()}F(["click"]);var De=k(`<div class="page page-narrow"><!> <!> <!> <!> <!> <section class="links svelte-1i19ct2"><a class="card link-card svelte-1i19ct2"><span class="glyph svelte-1i19ct2"><!></span>Guide d'utilisation</a> <a class="card link-card svelte-1i19ct2"><span class="glyph svelte-1i19ct2"><!></span>Référence API (OpenAPI)</a></section></div>`);function Ze(r,e){D(e,!1),T();var t=De(),c=s(t);ie(c,{title:"Paramètres",subtitle:"Compte, apparence et état du service."});var o=n(c,2);Ce(o,{});var d=n(o,2);Te(d,{});var l=n(d,2);Be(l,{});var i=n(l,2);Ae(i,{});var f=n(i,2),v=s(f),x=s(v),S=s(x);ke(S,{class:"icon-lg"}),a(x),g(),a(v);var m=n(v,2),h=s(m),y=s(h);xe(y,{class:"icon-lg"}),a(h),g(),a(m),a(f),a(t),C(p=>{U(v,"href",`${ce??""}/docs`),U(m,"href",p)},[()=>ve()]),b(r,t),M()}export{Ze as component};
