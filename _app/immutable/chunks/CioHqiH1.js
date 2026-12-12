import{B as Ge,j as je,k as $e,n as Ke,e as Xe,d as Ze,o as me,q as Je,r as Qe,l as ve,p as B,a as ge,h as xe,c as er}from"./B6xaQNxY.js";import{d as X,e as Me,aR as Re,i as E,l as U,n as He,E as m,g as y,I as rr,a0 as ar,J as he,k as z,m as P,C as ir,ay as fr,ac as _e,a3 as Z,aS as M,h as $,aT as nr,aB as tr,aL as sr,aU as ye,ax as ne,aV as ur,aW as lr,Q as or,Z as be,aX as cr,aG as dr,aA as De,a2 as Pe,aY as ee,Y as ze,aZ as vr,a_ as gr,av as hr,a4 as _r,ad as J,j as br,a$ as pr,G as Ar,ak as Er,v as Tr,ai as Fe,b0 as Sr,b1 as Be,p as te,b2 as pe,b3 as Ae,b4 as Cr,b5 as kr,b6 as Nr,b7 as wr,b8 as Ir,b9 as Or,ba as Lr,bb as Mr,bc as Rr,bd as Hr,be as x,bf as yr,bg as Dr,bh as Pr,bi as zr,o as Fr,R as Br,A as Ee,bj as Te,u as ie,bk as Ur,bl as D,aK as Vr,bm as Wr,x as Yr,y as qr,c as Gr,f as jr,s as $r,r as Kr,z as Xr,V as Zr}from"./D5_gLCKy.js";function mr(e,r){return r}function Jr(e,r,a){for(var i=[],f=r.length,n,t=r.length,s=0;s<f;s++){let h=r[s];Pe(h,()=>{if(n){if(n.pending.delete(h),n.done.add(h),n.pending.size===0){var c=e.outrogroups;fe(e,ne(n.done)),c.delete(n),c.size===0&&(e.outrogroups=null)}}else t-=1},!1)}if(t===0){var l=i.length===0&&a!==null;if(l){var d=a,o=d.parentNode;hr(o),o.append(d),e.items.clear()}fe(e,r,!l)}else n={pending:new Set(r),done:new Set},(e.outrogroups??(e.outrogroups=new Set)).add(n)}function fe(e,r,a=!0){var i;if(e.pending.size>0){i=new Set;for(const t of e.pending.values())for(const s of t)i.add(e.items.get(s).e)}for(var f=0;f<r.length;f++){var n=r[f];if(i!=null&&i.has(n)){n.f|=M;const t=document.createDocumentFragment();_r(n,t)}else J(r[f],a)}}var Se;function Qr(e,r,a,i,f,n=null){var t=e,s=new Map,l=(r&Re)!==0;if(l){var d=e;t=E?U(He(d)):d.appendChild(X())}E&&m();var o=null,h=sr(()=>{var A=a();return ye(A)?A:A==null?[]:ne(A)}),c,p=new Map,_=!0;function C(A){(w.effect.f&dr)===0&&(w.pending.delete(A),w.fallback=o,xr(w,c,t,r,i),o!==null&&(c.length===0?(o.f&M)===0?De(o):(o.f^=M,q(o,null,t)):Pe(o,()=>{o=null})))}function u(A){w.pending.delete(A)}var g=Me(()=>{c=y(h);var A=c.length;let N=!1;if(E){var k=rr(t)===ar;k!==(A===0)&&(t=he(),U(t),z(!1),N=!0)}for(var L=new Set,v=Z,b=tr(),T=0;T<A;T+=1){E&&P.nodeType===ir&&P.data===fr&&(t=P,N=!0,z(!1));var O=c[T],S=i(O,T),I=_?null:s.get(S);I?(I.v&&_e(I.v,O),I.i&&_e(I.i,T),b&&v.unskip_effect(I.e)):(I=ea(s,_?t:Se??(Se=X()),O,S,T,f,r,a),_||(I.e.f|=M),s.set(S,I)),L.add(S)}if(A===0&&n&&!o&&(_?o=$(()=>n(t)):(o=$(()=>n(Se??(Se=X()))),o.f|=M)),A>L.size&&nr(),E&&A>0&&U(he()),!_)if(p.set(v,L),b){for(const[F,K]of s)L.has(F)||v.skip_effect(K.e);v.oncommit(C),v.ondiscard(u)}else C(v);N&&z(!0),y(h)}),w={effect:g,items:s,pending:p,outrogroups:null,fallback:o};_=!1,E&&(t=P)}function V(e){for(;e!==null&&(e.f&vr)===0;)e=e.next;return e}function xr(e,r,a,i,f){var O,S,I,F,K,ue,le,oe,ce;var n=(i&gr)!==0,t=r.length,s=e.items,l=V(e.effect.first),d,o=null,h,c=[],p=[],_,C,u,g;if(n)for(g=0;g<t;g+=1)_=r[g],C=f(_,g),u=s.get(C).e,(u.f&M)===0&&((S=(O=u.nodes)==null?void 0:O.a)==null||S.measure(),(h??(h=new Set)).add(u));for(g=0;g<t;g+=1){if(_=r[g],C=f(_,g),u=s.get(C).e,e.outrogroups!==null)for(const R of e.outrogroups)R.pending.delete(u),R.done.delete(u);if((u.f&ee)!==0&&(De(u),n&&((F=(I=u.nodes)==null?void 0:I.a)==null||F.unfix(),(h??(h=new Set)).delete(u))),(u.f&M)!==0)if(u.f^=M,u===l)q(u,null,a);else{var w=o?o.next:l;u===e.effect.last&&(e.effect.last=u.prev),u.prev&&(u.prev.next=u.next),u.next&&(u.next.prev=u.prev),H(e,o,u),H(e,u,w),q(u,w,a),o=u,c=[],p=[],l=V(o.next);continue}if(u!==l){if(d!==void 0&&d.has(u)){if(c.length<p.length){var A=p[0],N;o=A.prev;var k=c[0],L=c[c.length-1];for(N=0;N<c.length;N+=1)q(c[N],A,a);for(N=0;N<p.length;N+=1)d.delete(p[N]);H(e,k.prev,L.next),H(e,o,k),H(e,L,A),l=A,o=L,g-=1,c=[],p=[]}else d.delete(u),q(u,l,a),H(e,u.prev,u.next),H(e,u,o===null?e.effect.first:o.next),H(e,o,u),o=u;continue}for(c=[],p=[];l!==null&&l!==u;)(d??(d=new Set)).add(l),p.push(l),l=V(l.next);if(l===null)continue}(u.f&M)===0&&c.push(u),o=u,l=V(u.next)}if(e.outrogroups!==null){for(const R of e.outrogroups)R.pending.size===0&&(fe(e,ne(R.done)),(K=e.outrogroups)==null||K.delete(R));e.outrogroups.size===0&&(e.outrogroups=null)}if(l!==null||d!==void 0){var v=[];if(d!==void 0)for(u of d)(u.f&ee)===0&&v.push(u);for(;l!==null;)(l.f&ee)===0&&l!==e.fallback&&v.push(l),l=V(l.next);var b=v.length;if(b>0){var T=(i&Re)!==0&&t===0?a:null;if(n){for(g=0;g<b;g+=1)(le=(ue=v[g].nodes)==null?void 0:ue.a)==null||le.measure();for(g=0;g<b;g+=1)(ce=(oe=v[g].nodes)==null?void 0:oe.a)==null||ce.fix()}Jr(e,v,T)}}n&&ze(()=>{var R,de;if(h!==void 0)for(u of h)(de=(R=u.nodes)==null?void 0:R.a)==null||de.apply()})}function ea(e,r,a,i,f,n,t,s){var l=(t&ur)!==0?(t&lr)===0?or(a,!1,!1):be(a):null,d=(t&cr)!==0?be(f):null;return{v:l,i:d,e:$(()=>(n(r,l??a,d??f,s),()=>{e.delete(i)}))}}function q(e,r,a){if(e.nodes)for(var i=e.nodes.start,f=e.nodes.end,n=r&&(r.f&M)===0?r.nodes.start:a;i!==null;){var t=br(i);if(n.before(i),i===f)return;i=t}}function H(e,r,a){r===null?e.effect.first=a:r.next=a,a===null?e.effect.last=r:a.prev=r}function ra(e,r,a,i,f){var s;E&&m();var n=(s=r.$$slots)==null?void 0:s[a],t=!1;n===!0&&(n=r.children,t=!0),n===void 0||n(e,t?()=>i:i)}function aa(e,r,a,i,f,n){let t=E;E&&m();var s=null;E&&P.nodeType===pr&&(s=P,m());var l=E?P:e,d=new Ge(l,!1);Me(()=>{const o=r()||null;var h=a||o==="svg"?Sr:void 0;if(o===null){d.ensure(null,null);return}return d.ensure(o,c=>{if(o){if(s=E?s:Er(o,h),je(s,s),i){var p=null;E&&$e(o)&&s.append(p=document.createComment(""));var _=E?He(s):s.appendChild(X());E&&(_===null?z(!1):U(_)),i(s,_),p==null||p.remove()}Tr.nodes.end=s,c.before(s)}E&&U(c)}),()=>{}},Ar),Fe(()=>{}),t&&(z(!0),U(l))}function ia(e,r){var a=void 0,i;Be(()=>{a!==(a=r())&&(i&&(J(i),i=null),a&&(i=$(()=>{te(()=>a(e))})))})}function Ue(e){var r,a,i="";if(typeof e=="string"||typeof e=="number")i+=e;else if(typeof e=="object")if(Array.isArray(e)){var f=e.length;for(r=0;r<f;r++)e[r]&&(a=Ue(e[r]))&&(i&&(i+=" "),i+=a)}else for(a in e)e[a]&&(i&&(i+=" "),i+=a);return i}function fa(){for(var e,r,a=0,i="",f=arguments.length;a<f;a++)(e=arguments[a])&&(r=Ue(e))&&(i&&(i+=" "),i+=r);return i}function na(e){return typeof e=="object"?fa(e):e??""}const Ce=[...` 	
\r\f \v\uFEFF`];function ta(e,r,a){var i=e==null?"":""+e;if(r&&(i=i?i+" "+r:r),a){for(var f of Object.keys(a))if(a[f])i=i?i+" "+f:f;else if(i.length)for(var n=f.length,t=0;(t=i.indexOf(f,t))>=0;){var s=t+n;(t===0||Ce.includes(i[t-1]))&&(s===i.length||Ce.includes(i[s]))?i=(t===0?"":i.substring(0,t))+i.substring(s+1):t=s}}return i===""?null:i}function ke(e,r=!1){var a=r?" !important;":";",i="";for(var f of Object.keys(e)){var n=e[f];n!=null&&n!==""&&(i+=" "+f+": "+n+a)}return i}function re(e){return e[0]!=="-"||e[1]!=="-"?e.toLowerCase():e}function sa(e,r){if(r){var a="",i,f;if(Array.isArray(r)?(i=r[0],f=r[1]):i=r,e){e=String(e).replaceAll(/\s*\/\*.*?\*\/\s*/g,"").trim();var n=!1,t=0,s=!1,l=[];i&&l.push(...Object.keys(i).map(re)),f&&l.push(...Object.keys(f).map(re));var d=0,o=-1;const C=e.length;for(var h=0;h<C;h++){var c=e[h];if(s?c==="/"&&e[h-1]==="*"&&(s=!1):n?n===c&&(n=!1):c==="/"&&e[h+1]==="*"?s=!0:c==='"'||c==="'"?n=c:c==="("?t++:c===")"&&t--,!s&&n===!1&&t===0){if(c===":"&&o===-1)o=h;else if(c===";"||h===C-1){if(o!==-1){var p=re(e.substring(d,o).trim());if(!l.includes(p)){c!==";"&&h++;var _=e.substring(d,h).trim();a+=" "+_+";"}}d=h+1,o=-1}}}}return i&&(a+=ke(i)),f&&(a+=ke(f,!0)),a=a.trim(),a===""?null:a}return e==null?null:String(e)}function ua(e,r,a,i,f,n){var t=e[pe];if(E||t!==a||t===void 0){var s=ta(a,i,n);(!E||s!==e.getAttribute("class"))&&(s==null?e.removeAttribute("class"):r?e.className=s:e.setAttribute("class",s)),e[pe]=a}else if(n&&f!==n)for(var l in n){var d=!!n[l];(f==null||d!==!!f[l])&&e.classList.toggle(l,d)}return n}function ae(e,r={},a,i){for(var f in a){var n=a[f];r[f]!==n&&(a[f]==null?e.style.removeProperty(f):e.style.setProperty(f,n,i))}}function la(e,r,a,i){var f=e[Ae];if(E||f!==r){var n=sa(r,i);(!E||n!==e.getAttribute("style"))&&(n==null?e.removeAttribute("style"):e.style.cssText=n),e[Ae]=r}else i&&(Array.isArray(i)?(ae(e,a==null?void 0:a[0],i[0]),ae(e,a==null?void 0:a[1],i[1],"important")):ae(e,a,i));return i}function Q(e,r,a=!1){if(e.multiple){if(r==null)return;if(!ye(r))return kr();for(var i of e.options)i.selected=r.includes(G(i));return}for(i of e.options){var f=G(i);if(Nr(f,r)){i.selected=!0;return}}(!a||r!==void 0)&&(e.selectedIndex=-1)}function Ve(e){var r=new MutationObserver(()=>{Q(e,e.__value)});r.observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["value"]}),Fe(()=>{r.disconnect()})}function Sa(e,r,a=r){var i=new WeakSet,f=!0;Cr(e,"change",n=>{var t=n?"[selected]":":checked",s;if(e.multiple)s=[].map.call(e.querySelectorAll(t),G);else{var l=e.querySelector(t)??e.querySelector("option:not([disabled])");s=l&&G(l)}a(s),e.__value=s,Z!==null&&i.add(Z)}),te(()=>{var n=r();if(e===document.activeElement){var t=Z;if(i.has(t))return}if(Q(e,n,f),f&&n===void 0){var s=e.querySelector(":checked");s!==null&&(n=G(s),a(n))}e.__value=n,f=!1}),Ve(e)}function G(e){return"__value"in e?e.__value:e.value}const W=Symbol("class"),Y=Symbol("style"),We=Symbol("is custom element"),Ye=Symbol("is html"),oa=x?"link":"LINK",Ne=x?"input":"INPUT",ca=x?"option":"OPTION",da=x?"select":"SELECT";function va(e){if(E){var r=!1,a=()=>{if(!r){if(r=!0,e.hasAttribute("value")){var i=e.value;j(e,"value",null),e.value=i}if(e.hasAttribute("checked")){var f=e.checked;j(e,"checked",null),e.checked=f}}};e[Pr]=a,ze(a),zr()}}function Ca(e,r){var a=se(e);a.checked!==(a.checked=r??void 0)&&(e.checked=r)}function ga(e,r){r?e.hasAttribute("selected")||e.setAttribute("selected",""):e.removeAttribute("selected")}function j(e,r,a,i){var f=se(e);E&&(f[r]=e.getAttribute(r),r==="src"||r==="srcset"||r==="href"&&e.nodeName===oa)||f[r]!==(f[r]=a)&&(r==="loading"&&(e[Ir]=a),a==null?e.removeAttribute(r):typeof a!="string"&&qe(e).includes(r)?e[r]=a:e.setAttribute(r,a))}function ha(e,r,a,i,f=!1,n=!1){if(E&&f&&e.nodeName===Ne){var t=e,s=t.type==="checkbox"?"defaultChecked":"defaultValue";s in a||va(t)}var l=se(e),d=l[We],o=!l[Ye];let h=E&&d;h&&z(!1);var c=r||{},p=e.nodeName===ca;for(var _ in r)_ in a||(a[_]=null);a.class?a.class=na(a.class):(i||a[W])&&(a.class=null),a[Y]&&(a.style??(a.style=null));var C=qe(e);if(e.nodeName===Ne&&"type"in a&&("value"in a||"__value"in a)){var u=a.type;(u!==c.type||u===void 0&&e.hasAttribute("type"))&&(c.type=u,j(e,"type",u))}for(const v in a){let b=a[v];if(p&&v==="value"&&b==null){e.value=e.__value="",c[v]=b;continue}if(v==="class"){var g=e.namespaceURI==="http://www.w3.org/1999/xhtml";ua(e,g,b,i,r==null?void 0:r[W],a[W]),c[v]=b,c[W]=a[W];continue}if(v==="style"){la(e,b,r==null?void 0:r[Y],a[Y]),c[v]=b,c[Y]=a[Y];continue}var w=c[v];if(!(b===w&&!(b===void 0&&e.hasAttribute(v)))){c[v]=b;var A=v[0]+v[1];if(A!=="$$")if(A==="on"){const T={},O="$$"+v;let S=v.slice(2);var N=Qe(S);if(Ke(S)&&(S=S.slice(0,-7),T.capture=!0),!N&&w){if(b!=null)continue;e.removeEventListener(S,c[O],T),c[O]=null}if(N)Xe(S,e,b),Ze([S]);else if(b!=null){let I=function(F){c[v].call(this,F)};c[O]=me(S,e,I,T)}}else if(v==="style")j(e,v,b);else if(v==="autofocus")yr(e,!!b);else if(!d&&(v==="__value"||v==="value"&&b!=null))e.value=e.__value=b;else if(v==="selected"&&p)ga(e,b);else{var k=v;o||(k=Je(k));var L=k==="defaultValue"||k==="defaultChecked";if(b==null&&!d&&!L)if(l[v]=null,k==="value"||k==="checked"){let T=e;const O=r===void 0;if(k==="value"){let S=T.defaultValue;T.removeAttribute(k),T.defaultValue=S,T.value=T.__value=O?S:null}else{let S=T.defaultChecked;T.removeAttribute(k),T.defaultChecked=S,T.checked=O?S:!1}}else e.removeAttribute(v);else L||C.includes(k)&&(d||typeof b!="string")?(e[k]=b,k in l&&(l[k]=Dr)):typeof b!="function"&&j(e,k,b)}}}return h&&z(!0),c}function we(e,r,a=[],i=[],f=[],n,t=!1,s=!1){wr(f,a,i,l=>{var d=void 0,o={},h=e.nodeName===da,c=!1;if(Be(()=>{var _=r(...l.map(y)),C=ha(e,d,_,n,t,s);c&&h&&"value"in _&&Q(e,_.value);for(let g of Object.getOwnPropertySymbols(o))_[g]||J(o[g]);for(let g of Object.getOwnPropertySymbols(_)){var u=_[g];g.description===Rr&&(!d||u!==d[g])&&(o[g]&&J(o[g]),o[g]=$(()=>ia(e,()=>u))),C[g]=u}d=C}),h){var p=e;te(()=>{Q(p,d.value,!0),Ve(p)})}c=!0})}function se(e){var r;return e[r=Or]??(e[r]={[We]:e.nodeName.includes("-"),[Ye]:e.namespaceURI===Lr})}var Ie=new Map;function qe(e){var r=e.getAttribute("is")||e.nodeName,a=Ie.get(r);if(a)return a;Ie.set(r,a=[]);for(var i,f=e,n=Element.prototype;n!==f;){i=Hr(f);for(var t in i)i[t].set&&t!=="innerHTML"&&t!=="textContent"&&t!=="innerText"&&a.push(t);f=Mr(f)}return a}function _a(e=!1){const r=Fr,a=r.l.u;if(!a)return;let i=()=>D(r.s);if(e){let f=0,n={};const t=Vr(()=>{let s=!1;const l=r.s;for(const d in l)l[d]!==n[d]&&(n[d]=l[d],s=!0);return s&&f++,f});i=()=>y(t)}a.b.length&&Br(()=>{Oe(r,i),Te(a.b)}),Ee(()=>{const f=ie(()=>a.m.map(Ur));return()=>{for(const n of f)typeof n=="function"&&n()}}),a.a.length&&Ee(()=>{Oe(r,i),Te(a.a)})}function Oe(e,r){if(e.l.s)for(const a of e.l.s)y(a);r()}Wr();/**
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
 */const ba={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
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
 */const pa=e=>{for(const r in e)if(r.startsWith("aria-")||r==="role"||r==="title")return!0;return!1};/**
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
 */const Le=(...e)=>e.filter((r,a,i)=>!!r&&r.trim()!==""&&i.indexOf(r)===a).join(" ").trim();var Aa=xe("<svg><!><!></svg>");function ka(e,r){const a=ve(r,["children","$$slots","$$events","$$legacy"]),i=ve(a,["name","color","size","strokeWidth","absoluteStrokeWidth","iconNode"]);Yr(r,!1);let f=B(r,"name",8,void 0),n=B(r,"color",8,"currentColor"),t=B(r,"size",8,24),s=B(r,"strokeWidth",8,2),l=B(r,"absoluteStrokeWidth",8,!1),d=B(r,"iconNode",24,()=>[]);_a();var o=Aa();we(o,(p,_,C)=>({...ba,...p,...i,width:t(),height:t(),stroke:n(),"stroke-width":_,class:C}),[()=>pa(i)?void 0:{"aria-hidden":"true"},()=>(D(l()),D(s()),D(t()),ie(()=>l()?Number(s())*24/Number(t()):s())),()=>(D(Le),D(f()),D(a),ie(()=>Le("lucide-icon","lucide",f()?`lucide-${f()}`:"",a.class)))]);var h=Gr(o);Qr(h,1,d,mr,(p,_)=>{var C=Xr(()=>Zr(y(_),2));let u=()=>y(C)[0],g=()=>y(C)[1];var w=er(),A=jr(w);aa(A,u,!0,(N,k)=>{we(N,()=>({...g()}))}),ge(p,w)});var c=$r(h);ra(c,r,"default",{}),Kr(o),ge(e,o),qr()}export{W as C,ka as I,la as a,ua as b,j as c,aa as d,Qr as e,we as f,Sa as g,mr as h,_a as i,Ve as j,Q as k,na as l,Ca as m,va as r,ra as s};
