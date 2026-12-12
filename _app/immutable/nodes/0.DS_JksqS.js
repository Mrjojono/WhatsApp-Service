var Be=Object.defineProperty;var ze=s=>{throw TypeError(s)};var qe=(s,e,t)=>e in s?Be(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t;var Ae=(s,e,t)=>qe(s,typeof e!="symbol"?e+"":e,t),Re=(s,e,t)=>e.has(s)||ze("Cannot "+t);var _=(s,e,t)=>(Re(s,e,"read from private field"),t?t.call(s):e.get(s)),O=(s,e,t)=>e.has(s)?ze("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(s):e.set(s,t);import{l as ce,s as ve,c as H,a as p,d as Se,b as C,g as Ce,e as K,f as y}from"../chunks/B6xaQNxY.js";import{o as Ke}from"../chunks/DKFmr4Of.js";import{b as E,g as n,Z as Ue,f as D,a as U,w as ye,x as de,c as o,r,B as J,s as c,t as L,y as ue,z as F,A as _e,bn as je,M as Ge,$ as Ve,aP as Me}from"../chunks/D5_gLCKy.js";import{i as G,c as Fe}from"../chunks/CHuW1TFR.js";import{M as He,k as Je}from"../chunks/BxY2RI-l.js";import{d as Ie,M as Xe,k as Ze,l as Qe,s as Pe}from"../chunks/2OjofENq.js";import{h as Ye}from"../chunks/CWI9Hd--.js";import{b as V}from"../chunks/9UMGP56B.js";import{p as et}from"../chunks/Bo6WQ3KV.js";import{a as g}from"../chunks/BO-MhVkP.js";import{c as be,B as ge,g as tt,d as De,t as st}from"../chunks/8qtKwh8o.js";import{B as at,t as $e,S as rt,M as nt}from"../chunks/XSiIWMm2.js";import{I as he,s as pe,r as Te,c as j,i as ot,e as we,b as ke,j as lt,k as it}from"../chunks/CioHqiH1.js";import{g as Le}from"../chunks/C3KZ273p.js";import{M as xe}from"../chunks/mAjF2iLB.js";import{S as ct}from"../chunks/CQ1Pz9Ao.js";import{I as vt}from"../chunks/HjZDe95K.js";import{C as dt}from"../chunks/RKFpmlIR.js";import{W as ut}from"../chunks/DBMG-fyz.js";import{K as ht}from"../chunks/DOe2DE_T.js";import{G as pt}from"../chunks/BnMp2j43.js";import{S as mt}from"../chunks/52x0PZSc.js";import{B as ft}from"../chunks/CXghdFAb.js";import{a as _t}from"../chunks/BH0IaU9U.js";import{l as Y}from"../chunks/Cb-Py3NR.js";import{L as bt}from"../chunks/DHphcd1B.js";function gt(s){var e=Ue(0);return function(){return arguments.length===1?(E(e,n(e)+1),arguments[0]):(n(e),s())}}const yt=!0,$t=!1,Ms=Object.freeze(Object.defineProperty({__proto__:null,prerender:yt,ssr:$t},Symbol.toStringTag,{value:"Module"}));function kt(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1"}]];he(s,ve({name:"layout-dashboard"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=D(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}function St(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["path",{d:"M4 5h16"}],["path",{d:"M4 12h16"}],["path",{d:"M4 19h16"}]];he(s,ve({name:"menu"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=D(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}function wt(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"m16 15-3-3 3-3"}]];he(s,ve({name:"panel-left-close"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=D(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}function xt(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}]];he(s,ve({name:"panel-left"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=D(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}function zt(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];he(s,ve({name:"settings"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=D(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}var ee,te,se,ae;class At{constructor(){O(this,ee,U(""));O(this,te,U(ye(be.server||ge)));O(this,se,U(""));O(this,ae,U(ye(!!be.server||V!==""&&!ge)));Ae(this,"defaultServer",ge||"même adresse que cette page")}get key(){return n(_(this,ee))}set key(e){E(_(this,ee),e,!0)}get server(){return n(_(this,te))}set server(e){E(_(this,te),e,!0)}get error(){return n(_(this,se))}set error(e){E(_(this,se),e,!0)}get showServer(){return n(_(this,ae))}set showServer(e){E(_(this,ae),e,!0)}get canSubmit(){return!!this.key.trim()&&!g.checking}async submit(e){this.error="",be.server=this.server;try{await g.login(this.key.trim()),this.key="",e==="/"&&Le(`${V}/dashboard`)}catch(t){this.error=t.message}}}ee=new WeakMap,te=new WeakMap,se=new WeakMap,ae=new WeakMap;var Mt=y('<label for="server" class="label">Serveur</label> <input id="server" type="url" class="input" placeholder="https://api.mondomaine.com"/> <p class="hint field-gap svelte-hs697s"> </p>',1),It=y('<p class="server-line svelte-hs697s">Serveur : <span class="mono"> </span> <button type="button" class="link">Modifier</button></p>'),Pt=y('<p class="error-text"> </p>'),Tt=y('<div class="screen svelte-hs697s"><div class="box svelte-hs697s"><div class="hero svelte-hs697s"><div class="logo svelte-hs697s"><!></div> <h1 class="title svelte-hs697s">WhatsApp Service</h1> <p class="muted">Connectez-vous avec votre clé API</p></div> <form class="card form-card svelte-hs697s"><!> <label for="api-key" class="label">Clé API</label> <input id="api-key" type="password" class="input" placeholder="sk_live_… ou clé administrateur" autocomplete="current-password"/> <!> <button type="submit" class="btn-primary btn-block submit svelte-hs697s"> </button> <p class="help svelte-hs697s">Le serveur et la clé sont conservés dans ce navigateur uniquement. Une clé de tenant se crée avec la clé admin (page Tenants) ou en CLI : <code class="kbd">wsvc tenants create Nom --with-key</code></p></form> <div class="links svelte-hs697s"><a class="svelte-hs697s">Accueil</a> <a class="svelte-hs697s">Documentation</a> <a class="svelte-hs697s">Référence API</a></div></div></div>');function Nt(s,e){de(e,!0);const t=new At;var v=Tt(),u=o(v),$=o(u),i=o($),f=o(i);xe(f,{class:"icon-lg"}),r(i),J(4),r($);var k=c($,2),x=o(k);{var A=a=>{var l=Mt(),m=c(D(l),2);Te(m);var N=c(m,2),S=o(N);r(N),L(()=>C(S,`Laisser vide pour : ${t.defaultServer??""}`)),Ie(m,()=>t.server,q=>t.server=q),p(a,l)},M=a=>{var l=It(),m=c(o(l)),N=o(m,!0);r(m);var S=c(m,2);r(l),L(()=>C(N,t.server||t.defaultServer)),K("click",S,()=>t.showServer=!0),p(a,l)};G(x,a=>{t.showServer?a(A):a(M,-1)})}var z=c(x,4);Te(z);var d=c(z,2);{var I=a=>{var l=Pt(),m=o(l,!0);r(l),L(()=>C(m,t.error)),p(a,l)};G(d,a=>{t.error&&a(I)})}var w=c(d,2),B=o(w,!0);r(w),J(2),r(k);var P=c(k,2),W=o(P),h=c(W,2),T=c(h,2);r(P),r(u),r(v),L(a=>{w.disabled=!t.canSubmit,C(B,g.checking?"Vérification…":"Se connecter"),j(W,"href",`${V??""}/`),j(h,"href",`${V??""}/docs`),j(T,"href",a)},[()=>tt()]),Ce("submit",k,a=>{a.preventDefault(),t.submit(e.path)}),Ie(z,()=>t.key,a=>t.key=a),p(s,v),ue()}Se(["click"]);const Ct=[{href:"/dashboard",label:"Vue d'ensemble",icon:kt},{href:"/sessions",label:"Sessions",icon:ct},{href:"/inbox",label:"Conversations",icon:vt},{href:"/messages",label:"Messages",icon:He},{href:"/contacts",label:"Contacts",icon:dt},{href:"/webhooks",label:"Webhooks",icon:ut},{href:"/api-keys",label:"Clés API",icon:ht},{href:"/usage",label:"Consommation",icon:pt},{href:"/audit",label:"Journal d'audit",icon:mt},{href:"/tenants",label:"Tenants",icon:ft,adminOnly:!0},{href:"/settings",label:"Paramètres",icon:zt}],Dt=s=>Ct.filter(e=>!e.adminOnly||s),Lt=s=>s==="/"||s.startsWith("/docs"),Ne="ws_sidebar";var re,ne,oe,le,ie;class Ot{constructor(){O(this,re,U(!1));O(this,ne,U(!1));O(this,oe,U(!1));O(this,le,U(ye([])));O(this,ie,F(()=>Dt(g.isAdmin)))}get collapsed(){return n(_(this,re))}set collapsed(e){E(_(this,re),e,!0)}get mobileOpen(){return n(_(this,ne))}set mobileOpen(e){E(_(this,ne),e,!0)}get showShortcuts(){return n(_(this,oe))}set showShortcuts(e){E(_(this,oe),e,!0)}get tenants(){return n(_(this,le))}set tenants(e){E(_(this,le),e,!0)}get nav(){return n(_(this,ie))}set nav(e){E(_(this,ie),e)}init(){this.collapsed=localStorage.getItem(Ne)==="collapsed"}toggleSidebar(){this.collapsed=!this.collapsed,localStorage.setItem(Ne,this.collapsed?"collapsed":"open")}current(e){return this.nav.find(t=>e.startsWith(t.href))}onKeydown(e){const t=e.target;if(!["INPUT","TEXTAREA","SELECT"].includes(t.tagName)&&(e.key==="?"&&(this.showShortcuts=!0),(e.ctrlKey||e.metaKey)&&/^[1-9]$/.test(e.key))){const v=this.nav[Number(e.key)-1];v&&(e.preventDefault(),Le(V+v.href))}}async loadTenants(){g.isAdmin&&(this.tenants=(await _t.tenants.list().catch(()=>[])).filter(e=>!e.isSystem))}async switchTenant(e){try{await g.actAs(e),De(`Vous agissez pour : ${g.tenantName}`,"success")}catch(t){st(t)}}startLive(){return Y.start(),()=>Y.stopStream()}}re=new WeakMap,ne=new WeakMap,oe=new WeakMap,le=new WeakMap,ie=new WeakMap;const b=new Ot;var fe=gt(()=>b),Et=y('<div class="row svelte-9545z7"><span> </span><kbd class="kbd"> </kbd></div>'),Wt=y('<div class="list svelte-9545z7"><!> <div class="row last svelte-9545z7"><span>Afficher cette aide</span><kbd class="kbd">?</kbd></div></div>');function Bt(s,e){de(e,!1),ot(),Xe(s,{get open(){return fe().showShortcuts},title:"Raccourcis clavier",onClose:()=>fe(fe().showShortcuts=!1),size:"sm",children:(t,v)=>{var u=Wt(),$=o(u);we($,3,()=>fe().nav.slice(0,9),i=>i.href,(i,f,k)=>{var x=Et(),A=o(x),M=o(A,!0);r(A);var z=c(A),d=o(z);r(z),r(x),L(()=>{C(M,n(f).label),C(d,`Ctrl+${n(k)+1}`)}),p(i,x)}),J(2),r(u),p(t,u)},$$slots:{default:!0}}),ue()}var qt=y('<button class="scrim svelte-6dohdz" aria-label="Fermer le menu"></button>'),Rt=y('<span class="shortcut svelte-6dohdz"> </span>'),Kt=y('<a><!> <span class="text svelte-6dohdz"> </span> <!></a>'),Ut=y('<button class="icon-btn expand svelte-6dohdz" aria-label="Développer"><!></button>'),jt=y('<!> <aside><div class="brand svelte-6dohdz"><span class="logo svelte-6dohdz"><!></span> <p class="name svelte-6dohdz">WhatsApp Service</p> <button class="icon-btn collapse svelte-6dohdz" aria-label="Réduire"><!></button></div> <nav class="nav svelte-6dohdz"></nav> <div class="bottom svelte-6dohdz"><!> <a class="link svelte-6dohdz" title="Documentation"><!><span class="text svelte-6dohdz">Documentation</span></a> <button class="link logout svelte-6dohdz" title="Déconnexion"><!><span class="text svelte-6dohdz">Déconnexion</span></button></div></aside>',1);function Gt(s,e){de(e,!0);function t(){g.logout(),De("Déconnecté")}var v=jt(),u=D(v);{var $=a=>{var l=qt();K("click",l,()=>b.mobileOpen=!1),p(a,l)};G(u,a=>{b.mobileOpen&&a($)})}var i=c(u,2);let f;var k=o(i),x=o(k),A=o(x);xe(A,{class:"icon-lg"}),r(x);var M=c(x,4),z=o(M);wt(z,{class:"icon"}),r(M),r(k);var d=c(k,2);we(d,23,()=>b.nav,a=>a.href,(a,l,m)=>{const N=F(()=>e.path.startsWith(n(l).href));var S=Kt();let q;var R=o(S);Fe(R,()=>n(l).icon,(Z,Q)=>{Q(Z,{class:"icon"})});var X=c(R,2),me=o(X,!0);r(X);var Oe=c(X,2);{var Ee=Z=>{var Q=Rt(),We=o(Q);r(Q),L(()=>C(We,`⌃${n(m)+1}`)),p(Z,Q)};G(Oe,Z=>{n(m)<9&&Z(Ee)})}r(S),L(()=>{j(S,"href",V+n(l).href),q=ke(S,1,"link svelte-6dohdz",null,q,{active:n(N)}),j(S,"title",b.collapsed?n(l).label:void 0),j(S,"aria-current",n(N)?"page":void 0),C(me,n(l).label)}),p(a,S)}),r(d);var I=c(d,2),w=o(I);{var B=a=>{var l=Ut(),m=o(l);xt(m,{class:"icon"}),r(l),K("click",l,()=>b.toggleSidebar()),p(a,l)};G(w,a=>{b.collapsed&&a(B)})}var P=c(w,2),W=o(P);at(W,{class:"icon"}),J(),r(P);var h=c(P,2),T=o(h);bt(T,{class:"icon"}),J(),r(h),r(I),r(i),L(()=>{f=ke(i,1,"sidebar svelte-6dohdz",null,f,{collapsed:b.collapsed,open:b.mobileOpen}),j(P,"href",`${V??""}/docs`)}),K("click",M,()=>b.toggleSidebar()),K("click",h,t),p(s,v),ue()}Se(["click"]);var Vt=y('<div class="splash svelte-10kiwnw"><span class="pulse svelte-10kiwnw"><!></span></div>');function Ft(s){var e=Vt(),t=o(e),v=o(t);xe(v,{class:"icon-lg"}),r(t),r(e),p(s,e)}var Ht=y('<option class="svelte-y7n507"> </option>'),Jt=y(`<select class="input input-sm tenant-select svelte-y7n507" title="Agir au nom d'un tenant"><option class="svelte-y7n507">Administration</option><!></select> <span class="admin svelte-y7n507">Admin</span>`,1),Xt=y('<span class="tenant svelte-y7n507"> </span>'),Zt=y('<header class="topbar svelte-y7n507"><button class="icon-btn burger svelte-y7n507" aria-label="Menu"><!></button> <p class="title svelte-y7n507"> </p> <span class="live svelte-y7n507"><span></span> </span> <!> <button class="icon-btn svelte-y7n507" aria-label="Changer de thème" title="Thème clair / sombre"><!></button></header>');function Qt(s,e){de(e,!0);const t=F(()=>{var h;return g.actingAsTenant?(h=g.me)==null?void 0:h.tenant.id:""});var v=Zt(),u=o(v),$=o(u);St($,{class:"icon-lg"}),r(u);var i=c(u,2),f=o(i,!0);r(i);var k=c(i,2),x=o(k);let A;var M=c(x);r(k);var z=c(k,2);{var d=h=>{var T=Jt(),a=D(T),l=o(a);l.value=l.__value="";var m=c(l);we(m,17,()=>b.tenants,S=>S.id,(S,q)=>{var R=Ht(),X=o(R,!0);r(R);var me={};L(()=>{C(X,n(q).name),me!==(me=n(q).id)&&(R.value=(R.__value=n(q).id)??"")}),p(S,R)}),r(a);var N;lt(a),J(2),L(()=>{N!==(N=n(t))&&(a.value=(a.__value=n(t))??"",it(a,n(t)))}),K("change",a,S=>b.switchTenant(S.currentTarget.value)),p(h,T)},I=h=>{var T=Xt(),a=o(T,!0);r(T),L(()=>C(a,g.tenantName)),p(h,T)};G(z,h=>{g.isAdmin?h(d):h(I,-1)})}var w=c(z,2),B=o(w);{var P=h=>{rt(h,{class:"icon"})},W=h=>{nt(h,{class:"icon"})};G(B,h=>{$e.dark?h(P):h(W,-1)})}r(w),r(v),L(()=>{C(f,e.title),j(k,"title",Y.connected?"Mises à jour en temps réel actives":"Temps réel indisponible, reconnexion…"),A=ke(x,1,"dot svelte-y7n507",null,A,{on:Y.connected}),C(M,` ${Y.connected?"En direct":"Hors ligne"}`)}),K("click",u,()=>b.mobileOpen=!0),K("click",w,()=>$e.toggle()),p(s,v),ue()}Se(["click","change"]);var Yt=y('<div class="app svelte-12qhfyh"><!> <div class="content svelte-12qhfyh"><!> <main class="main svelte-12qhfyh"><!></main></div></div> <!>',1),es=y("<!> <!> <!>",1);function Is(s,e){de(e,!0);const t=F(()=>et.url.pathname.slice(V.length)||"/"),v=F(()=>Lt(n(t))),u=F(()=>b.current(n(t)));Ke(()=>{$e.init(),b.init(),g.restore()}),_e(()=>{var d;if((d=g.me)!=null&&d.tenant.id)return b.startLive()}),_e(()=>{g.isAdmin&&b.loadTenants()}),_e(()=>{n(t),b.mobileOpen=!1});var $=es();Ce("keydown",je,d=>g.loggedIn&&!n(v)&&b.onKeydown(d)),Ye("12qhfyh",d=>{Ge(()=>{Ve.title=`${n(u)?`${n(u).label} — `:""}WhatsApp Service`})});var i=D($);{var f=d=>{var I=H(),w=D(I);Pe(w,()=>e.children??Me),p(d,I)},k=d=>{Ft(d)},x=d=>{Nt(d,{get path(){return n(t)}})},A=d=>{var I=Yt(),w=D(I),B=o(w);Gt(B,{get path(){return n(t)}});var P=c(B,2),W=o(P);{let l=F(()=>{var m;return((m=n(u))==null?void 0:m.label)??""});Qt(W,{get title(){return n(l)}})}var h=c(W,2),T=o(h);Je(T,()=>{var l;return(l=g.me)==null?void 0:l.tenant.id},l=>{var m=H(),N=D(m);Pe(N,()=>e.children??Me),p(l,m)}),r(h),r(P),r(w);var a=c(w,2);Bt(a,{}),p(d,I)};G(i,d=>{n(v)?d(f):g.ready?g.loggedIn?d(A,-1):d(x,2):d(k,1)})}var M=c(i,2);Ze(M,{});var z=c(M,2);Qe(z,{}),p(s,$),ue()}export{Is as component,Ms as universal};
