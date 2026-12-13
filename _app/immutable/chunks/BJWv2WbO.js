import{s as je,p as ee,u as $e}from"./BVnS-3Cd.js";import{B as me,j as Ke,k as Xe,n as Ze,e as Qe,d as Je,o as xe,q as er,r as rr,l as ge,p as B,a as he,h as ar,c as ir}from"./grU0k2KE.js";import{d as K,e as Re,aQ as He,i as E,l as U,n as ye,E as Z,g as y,I as fr,a0 as nr,J as _e,k as z,m as P,C as tr,ay as sr,ac as be,a3 as X,aR as M,h as $,aS as ur,aB as lr,aM as or,aT as De,ax as te,aU as cr,aV as dr,P as vr,Z as pe,aW as gr,aG as hr,aA as Pe,a2 as ze,aX as re,Y as Fe,aY as _r,aZ as br,av as pr,a4 as Ar,ad as Q,j as Er,a_ as Tr,G as Sr,ak as kr,v as Cr,ai as Be,a$ as Nr,b0 as Ue,p as se,b1 as Ae,b2 as Ee,b3 as wr,b4 as Ir,b5 as Or,b6 as Lr,b7 as Mr,b8 as Rr,b9 as Hr,ba as yr,bb as Dr,bc as Pr,bd as x,be as zr,bf as Fr,bg as Br,bh as Ur,o as Vr,Q as Wr,A as Te,bi as Se,u as fe,bj as Yr,bk as D,aL as qr,bl as Gr,x as jr,y as $r,c as mr,f as Kr,s as Xr,r as Zr,z as Qr,V as Jr}from"./CRl5upV_.js";function xr(e,r){return r}function ea(e,r,a){for(var i=[],f=r.length,n,t=r.length,s=0;s<f;s++){let h=r[s];ze(h,()=>{if(n){if(n.pending.delete(h),n.done.add(h),n.pending.size===0){var c=e.outrogroups;ne(e,te(n.done)),c.delete(n),c.size===0&&(e.outrogroups=null)}}else t-=1},!1)}if(t===0){var l=i.length===0&&a!==null;if(l){var d=a,o=d.parentNode;pr(o),o.append(d),e.items.clear()}ne(e,r,!l)}else n={pending:new Set(r),done:new Set},(e.outrogroups??(e.outrogroups=new Set)).add(n)}function ne(e,r,a=!0){var i;if(e.pending.size>0){i=new Set;for(const t of e.pending.values())for(const s of t)i.add(e.items.get(s).e)}for(var f=0;f<r.length;f++){var n=r[f];if(i!=null&&i.has(n)){n.f|=M;const t=document.createDocumentFragment();Ar(n,t)}else Q(r[f],a)}}var ke;function ra(e,r,a,i,f,n=null){var t=e,s=new Map,l=(r&He)!==0;if(l){var d=e;t=E?U(ye(d)):d.appendChild(K())}E&&Z();var o=null,h=or(()=>{var A=a();return De(A)?A:A==null?[]:te(A)}),c,p=new Map,_=!0;function k(A){(w.effect.f&hr)===0&&(w.pending.delete(A),w.fallback=o,aa(w,c,t,r,i),o!==null&&(c.length===0?(o.f&M)===0?Pe(o):(o.f^=M,q(o,null,t)):ze(o,()=>{o=null})))}function u(A){w.pending.delete(A)}var g=Re(()=>{c=y(h);var A=c.length;let N=!1;if(E){var C=fr(t)===nr;C!==(A===0)&&(t=_e(),U(t),z(!1),N=!0)}for(var L=new Set,v=X,b=lr(),T=0;T<A;T+=1){E&&P.nodeType===tr&&P.data===sr&&(t=P,N=!0,z(!1));var O=c[T],S=i(O,T),I=_?null:s.get(S);I?(I.v&&be(I.v,O),I.i&&be(I.i,T),b&&v.unskip_effect(I.e)):(I=ia(s,_?t:ke??(ke=K()),O,S,T,f,r,a),_||(I.e.f|=M),s.set(S,I)),L.add(S)}if(A===0&&n&&!o&&(_?o=$(()=>n(t)):(o=$(()=>n(ke??(ke=K()))),o.f|=M)),A>L.size&&ur(),E&&A>0&&U(_e()),!_)if(p.set(v,L),b){for(const[F,m]of s)L.has(F)||v.skip_effect(m.e);v.oncommit(k),v.ondiscard(u)}else k(v);N&&z(!0),y(h)}),w={effect:g,items:s,pending:p,outrogroups:null,fallback:o};_=!1,E&&(t=P)}function V(e){for(;e!==null&&(e.f&_r)===0;)e=e.next;return e}function aa(e,r,a,i,f){var O,S,I,F,m,le,oe,ce,de;var n=(i&br)!==0,t=r.length,s=e.items,l=V(e.effect.first),d,o=null,h,c=[],p=[],_,k,u,g;if(n)for(g=0;g<t;g+=1)_=r[g],k=f(_,g),u=s.get(k).e,(u.f&M)===0&&((S=(O=u.nodes)==null?void 0:O.a)==null||S.measure(),(h??(h=new Set)).add(u));for(g=0;g<t;g+=1){if(_=r[g],k=f(_,g),u=s.get(k).e,e.outrogroups!==null)for(const R of e.outrogroups)R.pending.delete(u),R.done.delete(u);if((u.f&re)!==0&&(Pe(u),n&&((F=(I=u.nodes)==null?void 0:I.a)==null||F.unfix(),(h??(h=new Set)).delete(u))),(u.f&M)!==0)if(u.f^=M,u===l)q(u,null,a);else{var w=o?o.next:l;u===e.effect.last&&(e.effect.last=u.prev),u.prev&&(u.prev.next=u.next),u.next&&(u.next.prev=u.prev),H(e,o,u),H(e,u,w),q(u,w,a),o=u,c=[],p=[],l=V(o.next);continue}if(u!==l){if(d!==void 0&&d.has(u)){if(c.length<p.length){var A=p[0],N;o=A.prev;var C=c[0],L=c[c.length-1];for(N=0;N<c.length;N+=1)q(c[N],A,a);for(N=0;N<p.length;N+=1)d.delete(p[N]);H(e,C.prev,L.next),H(e,o,C),H(e,L,A),l=A,o=L,g-=1,c=[],p=[]}else d.delete(u),q(u,l,a),H(e,u.prev,u.next),H(e,u,o===null?e.effect.first:o.next),H(e,o,u),o=u;continue}for(c=[],p=[];l!==null&&l!==u;)(d??(d=new Set)).add(l),p.push(l),l=V(l.next);if(l===null)continue}(u.f&M)===0&&c.push(u),o=u,l=V(u.next)}if(e.outrogroups!==null){for(const R of e.outrogroups)R.pending.size===0&&(ne(e,te(R.done)),(m=e.outrogroups)==null||m.delete(R));e.outrogroups.size===0&&(e.outrogroups=null)}if(l!==null||d!==void 0){var v=[];if(d!==void 0)for(u of d)(u.f&re)===0&&v.push(u);for(;l!==null;)(l.f&re)===0&&l!==e.fallback&&v.push(l),l=V(l.next);var b=v.length;if(b>0){var T=(i&He)!==0&&t===0?a:null;if(n){for(g=0;g<b;g+=1)(oe=(le=v[g].nodes)==null?void 0:le.a)==null||oe.measure();for(g=0;g<b;g+=1)(de=(ce=v[g].nodes)==null?void 0:ce.a)==null||de.fix()}ea(e,v,T)}}n&&Fe(()=>{var R,ve;if(h!==void 0)for(u of h)(ve=(R=u.nodes)==null?void 0:R.a)==null||ve.apply()})}function ia(e,r,a,i,f,n,t,s){var l=(t&cr)!==0?(t&dr)===0?vr(a,!1,!1):pe(a):null,d=(t&gr)!==0?pe(f):null;return{v:l,i:d,e:$(()=>(n(r,l??a,d??f,s),()=>{e.delete(i)}))}}function q(e,r,a){if(e.nodes)for(var i=e.nodes.start,f=e.nodes.end,n=r&&(r.f&M)===0?r.nodes.start:a;i!==null;){var t=Er(i);if(n.before(i),i===f)return;i=t}}function H(e,r,a){r===null?e.effect.first=a:r.next=a,a===null?e.effect.last=r:a.prev=r}function fa(e,r,a,i,f){var s;E&&Z();var n=(s=r.$$slots)==null?void 0:s[a],t=!1;n===!0&&(n=r.children,t=!0),n===void 0||n(e,t?()=>i:i)}function na(e,r,a,i,f,n){let t=E;E&&Z();var s=null;E&&P.nodeType===Tr&&(s=P,Z());var l=E?P:e,d=new me(l,!1);Re(()=>{const o=r()||null;var h=a||o==="svg"?Nr:void 0;if(o===null){d.ensure(null,null);return}return d.ensure(o,c=>{if(o){if(s=E?s:kr(o,h),Ke(s,s),i){var p=null;E&&Xe(o)&&s.append(p=document.createComment(""));var _=E?ye(s):s.appendChild(K());E&&(_===null?z(!1):U(_)),i(s,_),p==null||p.remove()}Cr.nodes.end=s,c.before(s)}E&&U(c)}),()=>{}},Sr),Be(()=>{}),t&&(z(!0),U(l))}function ta(e,r){var a=void 0,i;Ue(()=>{a!==(a=r())&&(i&&(Q(i),i=null),a&&(i=$(()=>{se(()=>a(e))})))})}function Ve(e){var r,a,i="";if(typeof e=="string"||typeof e=="number")i+=e;else if(typeof e=="object")if(Array.isArray(e)){var f=e.length;for(r=0;r<f;r++)e[r]&&(a=Ve(e[r]))&&(i&&(i+=" "),i+=a)}else for(a in e)e[a]&&(i&&(i+=" "),i+=a);return i}function sa(){for(var e,r,a=0,i="",f=arguments.length;a<f;a++)(e=arguments[a])&&(r=Ve(e))&&(i&&(i+=" "),i+=r);return i}function ua(e){return typeof e=="object"?sa(e):e??""}const Ce=[...` 	
\r\f \v\uFEFF`];function la(e,r,a){var i=e==null?"":""+e;if(r&&(i=i?i+" "+r:r),a){for(var f of Object.keys(a))if(a[f])i=i?i+" "+f:f;else if(i.length)for(var n=f.length,t=0;(t=i.indexOf(f,t))>=0;){var s=t+n;(t===0||Ce.includes(i[t-1]))&&(s===i.length||Ce.includes(i[s]))?i=(t===0?"":i.substring(0,t))+i.substring(s+1):t=s}}return i===""?null:i}function Ne(e,r=!1){var a=r?" !important;":";",i="";for(var f of Object.keys(e)){var n=e[f];n!=null&&n!==""&&(i+=" "+f+": "+n+a)}return i}function ae(e){return e[0]!=="-"||e[1]!=="-"?e.toLowerCase():e}function oa(e,r){if(r){var a="",i,f;if(Array.isArray(r)?(i=r[0],f=r[1]):i=r,e){e=String(e).replaceAll(/\s*\/\*.*?\*\/\s*/g,"").trim();var n=!1,t=0,s=!1,l=[];i&&l.push(...Object.keys(i).map(ae)),f&&l.push(...Object.keys(f).map(ae));var d=0,o=-1;const k=e.length;for(var h=0;h<k;h++){var c=e[h];if(s?c==="/"&&e[h-1]==="*"&&(s=!1):n?n===c&&(n=!1):c==="/"&&e[h+1]==="*"?s=!0:c==='"'||c==="'"?n=c:c==="("?t++:c===")"&&t--,!s&&n===!1&&t===0){if(c===":"&&o===-1)o=h;else if(c===";"||h===k-1){if(o!==-1){var p=ae(e.substring(d,o).trim());if(!l.includes(p)){c!==";"&&h++;var _=e.substring(d,h).trim();a+=" "+_+";"}}d=h+1,o=-1}}}}return i&&(a+=Ne(i)),f&&(a+=Ne(f,!0)),a=a.trim(),a===""?null:a}return e==null?null:String(e)}function ca(e,r,a,i,f,n){var t=e[Ae];if(E||t!==a||t===void 0){var s=la(a,i,n);(!E||s!==e.getAttribute("class"))&&(s==null?e.removeAttribute("class"):r?e.className=s:e.setAttribute("class",s)),e[Ae]=a}else if(n&&f!==n)for(var l in n){var d=!!n[l];(f==null||d!==!!f[l])&&e.classList.toggle(l,d)}return n}function ie(e,r={},a,i){for(var f in a){var n=a[f];r[f]!==n&&(a[f]==null?e.style.removeProperty(f):e.style.setProperty(f,n,i))}}function da(e,r,a,i){var f=e[Ee];if(E||f!==r){var n=oa(r,i);(!E||n!==e.getAttribute("style"))&&(n==null?e.removeAttribute("style"):e.style.cssText=n),e[Ee]=r}else i&&(Array.isArray(i)?(ie(e,a==null?void 0:a[0],i[0]),ie(e,a==null?void 0:a[1],i[1],"important")):ie(e,a,i));return i}function J(e,r,a=!1){if(e.multiple){if(r==null)return;if(!De(r))return Ir();for(var i of e.options)i.selected=r.includes(G(i));return}for(i of e.options){var f=G(i);if(Or(f,r)){i.selected=!0;return}}(!a||r!==void 0)&&(e.selectedIndex=-1)}function We(e){var r=new MutationObserver(()=>{J(e,e.__value)});r.observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["value"]}),Be(()=>{r.disconnect()})}function wa(e,r,a=r){var i=new WeakSet,f=!0;wr(e,"change",n=>{var t=n?"[selected]":":checked",s;if(e.multiple)s=[].map.call(e.querySelectorAll(t),G);else{var l=e.querySelector(t)??e.querySelector("option:not([disabled])");s=l&&G(l)}a(s),e.__value=s,X!==null&&i.add(X)}),se(()=>{var n=r();if(e===document.activeElement){var t=X;if(i.has(t))return}if(J(e,n,f),f&&n===void 0){var s=e.querySelector(":checked");s!==null&&(n=G(s),a(n))}e.__value=n,f=!1}),We(e)}function G(e){return"__value"in e?e.__value:e.value}const W=Symbol("class"),Y=Symbol("style"),Ye=Symbol("is custom element"),qe=Symbol("is html"),va=x?"link":"LINK",we=x?"input":"INPUT",ga=x?"option":"OPTION",ha=x?"select":"SELECT";function _a(e){if(E){var r=!1,a=()=>{if(!r){if(r=!0,e.hasAttribute("value")){var i=e.value;j(e,"value",null),e.value=i}if(e.hasAttribute("checked")){var f=e.checked;j(e,"checked",null),e.checked=f}}};e[Br]=a,Fe(a),Ur()}}function Ia(e,r){var a=ue(e);a.checked!==(a.checked=r??void 0)&&(e.checked=r)}function ba(e,r){r?e.hasAttribute("selected")||e.setAttribute("selected",""):e.removeAttribute("selected")}function j(e,r,a,i){var f=ue(e);E&&(f[r]=e.getAttribute(r),r==="src"||r==="srcset"||r==="href"&&e.nodeName===va)||f[r]!==(f[r]=a)&&(r==="loading"&&(e[Mr]=a),a==null?e.removeAttribute(r):typeof a!="string"&&Ge(e).includes(r)?e[r]=a:e.setAttribute(r,a))}function pa(e,r,a,i,f=!1,n=!1){if(E&&f&&e.nodeName===we){var t=e,s=t.type==="checkbox"?"defaultChecked":"defaultValue";s in a||_a(t)}var l=ue(e),d=l[Ye],o=!l[qe];let h=E&&d;h&&z(!1);var c=r||{},p=e.nodeName===ga;for(var _ in r)_ in a||(a[_]=null);a.class?a.class=ua(a.class):(i||a[W])&&(a.class=null),a[Y]&&(a.style??(a.style=null));var k=Ge(e);if(e.nodeName===we&&"type"in a&&("value"in a||"__value"in a)){var u=a.type;(u!==c.type||u===void 0&&e.hasAttribute("type"))&&(c.type=u,j(e,"type",u))}for(const v in a){let b=a[v];if(p&&v==="value"&&b==null){e.value=e.__value="",c[v]=b;continue}if(v==="class"){var g=e.namespaceURI==="http://www.w3.org/1999/xhtml";ca(e,g,b,i,r==null?void 0:r[W],a[W]),c[v]=b,c[W]=a[W];continue}if(v==="style"){da(e,b,r==null?void 0:r[Y],a[Y]),c[v]=b,c[Y]=a[Y];continue}var w=c[v];if(!(b===w&&!(b===void 0&&e.hasAttribute(v)))){c[v]=b;var A=v[0]+v[1];if(A!=="$$")if(A==="on"){const T={},O="$$"+v;let S=v.slice(2);var N=rr(S);if(Ze(S)&&(S=S.slice(0,-7),T.capture=!0),!N&&w){if(b!=null)continue;e.removeEventListener(S,c[O],T),c[O]=null}if(N)Qe(S,e,b),Je([S]);else if(b!=null){let I=function(F){c[v].call(this,F)};c[O]=xe(S,e,I,T)}}else if(v==="style")j(e,v,b);else if(v==="autofocus")zr(e,!!b);else if(!d&&(v==="__value"||v==="value"&&b!=null))e.value=e.__value=b;else if(v==="selected"&&p)ba(e,b);else{var C=v;o||(C=er(C));var L=C==="defaultValue"||C==="defaultChecked";if(b==null&&!d&&!L)if(l[v]=null,C==="value"||C==="checked"){let T=e;const O=r===void 0;if(C==="value"){let S=T.defaultValue;T.removeAttribute(C),T.defaultValue=S,T.value=T.__value=O?S:null}else{let S=T.defaultChecked;T.removeAttribute(C),T.defaultChecked=S,T.checked=O?S:!1}}else e.removeAttribute(v);else L||k.includes(C)&&(d||typeof b!="string")?(e[C]=b,C in l&&(l[C]=Fr)):typeof b!="function"&&j(e,C,b)}}}return h&&z(!0),c}function Ie(e,r,a=[],i=[],f=[],n,t=!1,s=!1){Lr(f,a,i,l=>{var d=void 0,o={},h=e.nodeName===ha,c=!1;if(Ue(()=>{var _=r(...l.map(y)),k=pa(e,d,_,n,t,s);c&&h&&"value"in _&&J(e,_.value);for(let g of Object.getOwnPropertySymbols(o))_[g]||Q(o[g]);for(let g of Object.getOwnPropertySymbols(_)){var u=_[g];g.description===Dr&&(!d||u!==d[g])&&(o[g]&&Q(o[g]),o[g]=$(()=>ta(e,()=>u))),k[g]=u}d=k}),h){var p=e;se(()=>{J(p,d.value,!0),We(p)})}c=!0})}function ue(e){var r;return e[r=Rr]??(e[r]={[Ye]:e.nodeName.includes("-"),[qe]:e.namespaceURI===Hr})}var Oe=new Map;function Ge(e){var r=e.getAttribute("is")||e.nodeName,a=Oe.get(r);if(a)return a;Oe.set(r,a=[]);for(var i,f=e,n=Element.prototype;n!==f;){i=Pr(f);for(var t in i)i[t].set&&t!=="innerHTML"&&t!=="textContent"&&t!=="innerText"&&a.push(t);f=yr(f)}return a}function Aa(e=!1){const r=Vr,a=r.l.u;if(!a)return;let i=()=>D(r.s);if(e){let f=0,n={};const t=qr(()=>{let s=!1;const l=r.s;for(const d in l)l[d]!==n[d]&&(n[d]=l[d],s=!0);return s&&f++,f});i=()=>y(t)}a.b.length&&Wr(()=>{Le(r,i),Se(a.b)}),Te(()=>{const f=fe(()=>a.m.map(Yr));return()=>{for(const n of f)typeof n=="function"&&n()}}),a.a.length&&Te(()=>{Le(r,i),Se(a.a)})}function Le(e,r){if(e.l.s)for(const a of e.l.s)y(a);r()}const Oa={get error(){return ee.error},get status(){return ee.status},get url(){return ee.url}},La={get current(){return $e.current},check:je.updated.check};Gr();/**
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
 */const Ea={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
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
 */const Ta=e=>{for(const r in e)if(r.startsWith("aria-")||r==="role"||r==="title")return!0;return!1};/**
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
 */const Me=(...e)=>e.filter((r,a,i)=>!!r&&r.trim()!==""&&i.indexOf(r)===a).join(" ").trim();var Sa=ar("<svg><!><!></svg>");function Ma(e,r){const a=ge(r,["children","$$slots","$$events","$$legacy"]),i=ge(a,["name","color","size","strokeWidth","absoluteStrokeWidth","iconNode"]);jr(r,!1);let f=B(r,"name",8,void 0),n=B(r,"color",8,"currentColor"),t=B(r,"size",8,24),s=B(r,"strokeWidth",8,2),l=B(r,"absoluteStrokeWidth",8,!1),d=B(r,"iconNode",24,()=>[]);Aa();var o=Sa();Ie(o,(p,_,k)=>({...Ea,...p,...i,width:t(),height:t(),stroke:n(),"stroke-width":_,class:k}),[()=>Ta(i)?void 0:{"aria-hidden":"true"},()=>(D(l()),D(s()),D(t()),fe(()=>l()?Number(s())*24/Number(t()):s())),()=>(D(Me),D(f()),D(a),fe(()=>Me("lucide-icon","lucide",f()?`lucide-${f()}`:"",a.class)))]);var h=mr(o);ra(h,1,d,xr,(p,_)=>{var k=Qr(()=>Jr(y(_),2));let u=()=>y(k)[0],g=()=>y(k)[1];var w=ir(),A=Kr(w);na(A,u,!0,(N,C)=>{Ie(N,()=>({...g()}))}),he(p,w)});var c=Xr(h);fa(c,r,"default",{}),Zr(o),he(e,o),$r()}export{W as C,Ma as I,da as a,ca as b,j as c,na as d,ra as e,Ie as f,wa as g,xr as h,Aa as i,We as j,J as k,ua as l,Ia as m,Oa as p,_a as r,fa as s,La as u};
