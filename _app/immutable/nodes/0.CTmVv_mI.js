var Be=Object.defineProperty;var Ae=s=>{throw TypeError(s)};var qe=(s,e,t)=>e in s?Be(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t;var Ie=(s,e,t)=>qe(s,typeof e!="symbol"?e+"":e,t),Ke=(s,e,t)=>e.has(s)||Ae("Cannot "+t);var _=(s,e,t)=>(Ke(s,e,"read from private field"),t?t.call(s):e.get(s)),D=(s,e,t)=>e.has(s)?Ae("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(s):e.set(s,t);import{l as ce,s as ve,c as H,a as p,d as we,b as N,g as Oe,e as K,f as y}from"../chunks/grU0k2KE.js";import{b as E,g as n,Z as Ue,f as O,a as U,w as $e,x as de,c as o,r,B as J,s as c,t as C,y as ue,z as V,R as je,A as _e,bm as Ge,L as Fe,$ as Ve,bn as Me}from"../chunks/CRl5upV_.js";import{i as G,c as He}from"../chunks/DtwwVPI4.js";import{M as Je,k as Xe}from"../chunks/CdQmX6h9.js";import{d as Pe,M as Ze,k as Qe,l as Ye,s as Te}from"../chunks/BFcf5hYb.js";import{h as et}from"../chunks/B97KxhUm.js";import{b as F,g as Ce}from"../chunks/BVnS-3Cd.js";import{u as tt,p as st}from"../chunks/DpHCutaD.js";import{a as g}from"../chunks/De4_Efzf.js";import{c as be,B as ge,g as at,d as De,t as rt}from"../chunks/XcIOYKQr.js";import{B as nt,t as ke,S as ot,M as lt}from"../chunks/Bm0BI8E8.js";import{I as he,s as pe,r as Le,c as j,i as it,e as xe,b as Se,j as ct,k as vt}from"../chunks/BJWv2WbO.js";import{M as ze}from"../chunks/BLAIh2Qr.js";import{S as dt}from"../chunks/BF008hPk.js";import{I as ut}from"../chunks/Bv1mbuZs.js";import{C as ht}from"../chunks/CcC56-f0.js";import{W as pt}from"../chunks/CI5w6vWR.js";import{K as mt}from"../chunks/BvJA8BBm.js";import{G as ft}from"../chunks/l8bX0hac.js";import{S as _t}from"../chunks/BGd3-uam.js";import{B as bt}from"../chunks/CSG6RrrI.js";import{a as gt}from"../chunks/DKl7kesg.js";import{l as Y}from"../chunks/DBvrWxyK.js";import{L as yt}from"../chunks/C3mjkac6.js";function $t(s){var e=Ue(0);return function(){return arguments.length===1?(E(e,n(e)+1),arguments[0]):(n(e),s())}}const kt=!0,St=!1,Ms=Object.freeze(Object.defineProperty({__proto__:null,prerender:kt,ssr:St},Symbol.toStringTag,{value:"Module"})),ye="ws_reloaded_for_update";async function wt(){if(!await tt.check().catch(()=>!1)){sessionStorage.removeItem(ye);return}sessionStorage.getItem(ye)||(sessionStorage.setItem(ye,"1"),location.reload())}function xt(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1"}]];he(s,ve({name:"layout-dashboard"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=O(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}function zt(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["path",{d:"M4 5h16"}],["path",{d:"M4 12h16"}],["path",{d:"M4 19h16"}]];he(s,ve({name:"menu"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=O(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}function At(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"m16 15-3-3 3-3"}]];he(s,ve({name:"panel-left-close"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=O(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}function It(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}]];he(s,ve({name:"panel-left"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=O(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}function Mt(s,e){const t=ce(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const v=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];he(s,ve({name:"settings"},()=>t,{get iconNode(){return v},children:(u,$)=>{var i=H(),f=O(i);pe(f,e,"default",{}),p(u,i)},$$slots:{default:!0}}))}var ee,te,se,ae;class Pt{constructor(){D(this,ee,U(""));D(this,te,U($e(be.server||ge)));D(this,se,U(""));D(this,ae,U($e(!!be.server||F!==""&&!ge)));Ie(this,"defaultServer",ge||"même adresse que cette page")}get key(){return n(_(this,ee))}set key(e){E(_(this,ee),e,!0)}get server(){return n(_(this,te))}set server(e){E(_(this,te),e,!0)}get error(){return n(_(this,se))}set error(e){E(_(this,se),e,!0)}get showServer(){return n(_(this,ae))}set showServer(e){E(_(this,ae),e,!0)}get canSubmit(){return!!this.key.trim()&&!g.checking}async submit(e){this.error="",be.server=this.server;try{await g.login(this.key.trim()),this.key="",e==="/"&&Ce(`${F}/dashboard`)}catch(t){this.error=t.message}}}ee=new WeakMap,te=new WeakMap,se=new WeakMap,ae=new WeakMap;var Tt=y('<label for="server" class="label">Serveur</label> <input id="server" type="url" class="input" placeholder="https://api.mondomaine.com"/> <p class="hint field-gap svelte-hs697s"> </p>',1),Lt=y('<p class="server-line svelte-hs697s">Serveur : <span class="mono"> </span> <button type="button" class="link">Modifier</button></p>'),Nt=y('<p class="error-text"> </p>'),Ot=y('<div class="screen svelte-hs697s"><div class="box svelte-hs697s"><div class="hero svelte-hs697s"><div class="logo svelte-hs697s"><!></div> <h1 class="title svelte-hs697s">WhatsApp Service</h1> <p class="muted">Connectez-vous avec votre clé API</p></div> <form class="card form-card svelte-hs697s"><!> <label for="api-key" class="label">Clé API</label> <input id="api-key" type="password" class="input" placeholder="sk_live_… ou clé administrateur" autocomplete="current-password"/> <!> <button type="submit" class="btn-primary btn-block submit svelte-hs697s"> </button> <p class="help svelte-hs697s">Le serveur et la clé sont conservés dans ce navigateur uniquement. Une clé de tenant se crée avec la clé admin (page Tenants) ou en CLI : <code class="kbd">wsvc tenants create Nom --with-key</code></p></form> <div class="links svelte-hs697s"><a class="svelte-hs697s">Accueil</a> <a class="svelte-hs697s">Documentation</a> <a class="svelte-hs697s">Référence API</a></div></div></div>');function Ct(s,e){de(e,!0);const t=new Pt;var v=Ot(),u=o(v),$=o(u),i=o($),f=o(i);ze(f,{class:"icon-lg"}),r(i),J(4),r($);var k=c($,2),x=o(k);{var A=a=>{var l=Tt(),m=c(O(l),2);Le(m);var L=c(m,2),S=o(L);r(L),C(()=>N(S,`Laisser vide pour : ${t.defaultServer??""}`)),Pe(m,()=>t.server,B=>t.server=B),p(a,l)},I=a=>{var l=Lt(),m=c(o(l)),L=o(m,!0);r(m);var S=c(m,2);r(l),C(()=>N(L,t.server||t.defaultServer)),K("click",S,()=>t.showServer=!0),p(a,l)};G(x,a=>{t.showServer?a(A):a(I,-1)})}var z=c(x,4);Le(z);var d=c(z,2);{var M=a=>{var l=Nt(),m=o(l,!0);r(l),C(()=>N(m,t.error)),p(a,l)};G(d,a=>{t.error&&a(M)})}var w=c(d,2),W=o(w,!0);r(w),J(2),r(k);var P=c(k,2),R=o(P),h=c(R,2),T=c(h,2);r(P),r(u),r(v),C(a=>{w.disabled=!t.canSubmit,N(W,g.checking?"Vérification…":"Se connecter"),j(R,"href",`${F??""}/`),j(h,"href",`${F??""}/docs`),j(T,"href",a)},[()=>at()]),Oe("submit",k,a=>{a.preventDefault(),t.submit(e.path)}),Pe(z,()=>t.key,a=>t.key=a),p(s,v),ue()}we(["click"]);const Dt=[{href:"/dashboard",label:"Vue d'ensemble",icon:xt},{href:"/sessions",label:"Sessions",icon:dt},{href:"/inbox",label:"Conversations",icon:ut},{href:"/messages",label:"Messages",icon:Je},{href:"/contacts",label:"Contacts",icon:ht},{href:"/webhooks",label:"Webhooks",icon:pt},{href:"/api-keys",label:"Clés API",icon:mt},{href:"/usage",label:"Consommation",icon:ft},{href:"/audit",label:"Journal d'audit",icon:_t},{href:"/tenants",label:"Tenants",icon:bt,adminOnly:!0},{href:"/settings",label:"Paramètres",icon:Mt}],Et=s=>Dt.filter(e=>!e.adminOnly||s),Rt=s=>s==="/"||s.startsWith("/docs"),Ne="ws_sidebar";var re,ne,oe,le,ie;class Wt{constructor(){D(this,re,U(!1));D(this,ne,U(!1));D(this,oe,U(!1));D(this,le,U($e([])));D(this,ie,V(()=>Et(g.isAdmin)))}get collapsed(){return n(_(this,re))}set collapsed(e){E(_(this,re),e,!0)}get mobileOpen(){return n(_(this,ne))}set mobileOpen(e){E(_(this,ne),e,!0)}get showShortcuts(){return n(_(this,oe))}set showShortcuts(e){E(_(this,oe),e,!0)}get tenants(){return n(_(this,le))}set tenants(e){E(_(this,le),e,!0)}get nav(){return n(_(this,ie))}set nav(e){E(_(this,ie),e)}init(){this.collapsed=localStorage.getItem(Ne)==="collapsed"}toggleSidebar(){this.collapsed=!this.collapsed,localStorage.setItem(Ne,this.collapsed?"collapsed":"open")}current(e){return this.nav.find(t=>e.startsWith(t.href))}onKeydown(e){const t=e.target;if(!["INPUT","TEXTAREA","SELECT"].includes(t.tagName)&&(e.key==="?"&&(this.showShortcuts=!0),(e.ctrlKey||e.metaKey)&&/^[1-9]$/.test(e.key))){const v=this.nav[Number(e.key)-1];v&&(e.preventDefault(),Ce(F+v.href))}}async loadTenants(){g.isAdmin&&(this.tenants=(await gt.tenants.list().catch(()=>[])).filter(e=>!e.isSystem))}async switchTenant(e){try{await g.actAs(e),De(`Vous agissez pour : ${g.tenantName}`,"success")}catch(t){rt(t)}}startLive(){return Y.start(),()=>Y.stopStream()}}re=new WeakMap,ne=new WeakMap,oe=new WeakMap,le=new WeakMap,ie=new WeakMap;const b=new Wt;var fe=$t(()=>b),Bt=y('<div class="row svelte-9545z7"><span> </span><kbd class="kbd"> </kbd></div>'),qt=y('<div class="list svelte-9545z7"><!> <div class="row last svelte-9545z7"><span>Afficher cette aide</span><kbd class="kbd">?</kbd></div></div>');function Kt(s,e){de(e,!1),it(),Ze(s,{get open(){return fe().showShortcuts},title:"Raccourcis clavier",onClose:()=>fe(fe().showShortcuts=!1),size:"sm",children:(t,v)=>{var u=qt(),$=o(u);xe($,3,()=>fe().nav.slice(0,9),i=>i.href,(i,f,k)=>{var x=Bt(),A=o(x),I=o(A,!0);r(A);var z=c(A),d=o(z);r(z),r(x),C(()=>{N(I,n(f).label),N(d,`Ctrl+${n(k)+1}`)}),p(i,x)}),J(2),r(u),p(t,u)},$$slots:{default:!0}}),ue()}var Ut=y('<button class="scrim svelte-6dohdz" aria-label="Fermer le menu"></button>'),jt=y('<span class="shortcut svelte-6dohdz"> </span>'),Gt=y('<a><!> <span class="text svelte-6dohdz"> </span> <!></a>'),Ft=y('<button class="icon-btn expand svelte-6dohdz" aria-label="Développer"><!></button>'),Vt=y('<!> <aside><div class="brand svelte-6dohdz"><span class="logo svelte-6dohdz"><!></span> <p class="name svelte-6dohdz">WhatsApp Service</p> <button class="icon-btn collapse svelte-6dohdz" aria-label="Réduire"><!></button></div> <nav class="nav svelte-6dohdz"></nav> <div class="bottom svelte-6dohdz"><!> <a class="link svelte-6dohdz" title="Documentation"><!><span class="text svelte-6dohdz">Documentation</span></a> <button class="link logout svelte-6dohdz" title="Déconnexion"><!><span class="text svelte-6dohdz">Déconnexion</span></button></div></aside>',1);function Ht(s,e){de(e,!0);function t(){g.logout(),De("Déconnecté")}var v=Vt(),u=O(v);{var $=a=>{var l=Ut();K("click",l,()=>b.mobileOpen=!1),p(a,l)};G(u,a=>{b.mobileOpen&&a($)})}var i=c(u,2);let f;var k=o(i),x=o(k),A=o(x);ze(A,{class:"icon-lg"}),r(x);var I=c(x,4),z=o(I);At(z,{class:"icon"}),r(I),r(k);var d=c(k,2);xe(d,23,()=>b.nav,a=>a.href,(a,l,m)=>{const L=V(()=>e.path.startsWith(n(l).href));var S=Gt();let B;var q=o(S);He(q,()=>n(l).icon,(Z,Q)=>{Q(Z,{class:"icon"})});var X=c(q,2),me=o(X,!0);r(X);var Ee=c(X,2);{var Re=Z=>{var Q=jt(),We=o(Q);r(Q),C(()=>N(We,`⌃${n(m)+1}`)),p(Z,Q)};G(Ee,Z=>{n(m)<9&&Z(Re)})}r(S),C(()=>{j(S,"href",F+n(l).href),B=Se(S,1,"link svelte-6dohdz",null,B,{active:n(L)}),j(S,"title",b.collapsed?n(l).label:void 0),j(S,"aria-current",n(L)?"page":void 0),N(me,n(l).label)}),p(a,S)}),r(d);var M=c(d,2),w=o(M);{var W=a=>{var l=Ft(),m=o(l);It(m,{class:"icon"}),r(l),K("click",l,()=>b.toggleSidebar()),p(a,l)};G(w,a=>{b.collapsed&&a(W)})}var P=c(w,2),R=o(P);nt(R,{class:"icon"}),J(),r(P);var h=c(P,2),T=o(h);yt(T,{class:"icon"}),J(),r(h),r(M),r(i),C(()=>{f=Se(i,1,"sidebar svelte-6dohdz",null,f,{collapsed:b.collapsed,open:b.mobileOpen}),j(P,"href",`${F??""}/docs`)}),K("click",I,()=>b.toggleSidebar()),K("click",h,t),p(s,v),ue()}we(["click"]);var Jt=y('<div class="splash svelte-10kiwnw"><span class="pulse svelte-10kiwnw"><!></span></div>');function Xt(s){var e=Jt(),t=o(e),v=o(t);ze(v,{class:"icon-lg"}),r(t),r(e),p(s,e)}var Zt=y('<option class="svelte-y7n507"> </option>'),Qt=y(`<select class="input input-sm tenant-select svelte-y7n507" title="Agir au nom d'un tenant"><option class="svelte-y7n507">Administration</option><!></select> <span class="admin svelte-y7n507">Admin</span>`,1),Yt=y('<span class="tenant svelte-y7n507"> </span>'),es=y('<header class="topbar svelte-y7n507"><button class="icon-btn burger svelte-y7n507" aria-label="Menu"><!></button> <p class="title svelte-y7n507"> </p> <span class="live svelte-y7n507"><span></span> </span> <!> <button class="icon-btn svelte-y7n507" aria-label="Changer de thème" title="Thème clair / sombre"><!></button></header>');function ts(s,e){de(e,!0);const t=V(()=>{var h;return g.actingAsTenant?(h=g.me)==null?void 0:h.tenant.id:""});var v=es(),u=o(v),$=o(u);zt($,{class:"icon-lg"}),r(u);var i=c(u,2),f=o(i,!0);r(i);var k=c(i,2),x=o(k);let A;var I=c(x);r(k);var z=c(k,2);{var d=h=>{var T=Qt(),a=O(T),l=o(a);l.value=l.__value="";var m=c(l);xe(m,17,()=>b.tenants,S=>S.id,(S,B)=>{var q=Zt(),X=o(q,!0);r(q);var me={};C(()=>{N(X,n(B).name),me!==(me=n(B).id)&&(q.value=(q.__value=n(B).id)??"")}),p(S,q)}),r(a);var L;ct(a),J(2),C(()=>{L!==(L=n(t))&&(a.value=(a.__value=n(t))??"",vt(a,n(t)))}),K("change",a,S=>b.switchTenant(S.currentTarget.value)),p(h,T)},M=h=>{var T=Yt(),a=o(T,!0);r(T),C(()=>N(a,g.tenantName)),p(h,T)};G(z,h=>{g.isAdmin?h(d):h(M,-1)})}var w=c(z,2),W=o(w);{var P=h=>{ot(h,{class:"icon"})},R=h=>{lt(h,{class:"icon"})};G(W,h=>{ke.dark?h(P):h(R,-1)})}r(w),r(v),C(()=>{N(f,e.title),j(k,"title",Y.connected?"Mises à jour en temps réel actives":"Temps réel indisponible, reconnexion…"),A=Se(x,1,"dot svelte-y7n507",null,A,{on:Y.connected}),N(I,` ${Y.connected?"En direct":"Hors ligne"}`)}),K("click",u,()=>b.mobileOpen=!0),K("click",w,()=>ke.toggle()),p(s,v),ue()}we(["click","change"]);var ss=y('<div class="app svelte-12qhfyh"><!> <div class="content svelte-12qhfyh"><!> <main class="main svelte-12qhfyh"><!></main></div></div> <!>',1),as=y("<!> <!> <!>",1);function Ps(s,e){de(e,!0);const t=V(()=>st.url.pathname.slice(F.length)||"/"),v=V(()=>Rt(n(t))),u=V(()=>b.current(n(t)));je(()=>{wt(),ke.init(),b.init(),g.restore()}),_e(()=>{var d;if((d=g.me)!=null&&d.tenant.id)return b.startLive()}),_e(()=>{g.isAdmin&&b.loadTenants()}),_e(()=>{n(t),b.mobileOpen=!1});var $=as();Oe("keydown",Ge,d=>g.loggedIn&&!n(v)&&b.onKeydown(d)),et("12qhfyh",d=>{Fe(()=>{Ve.title=`${n(u)?`${n(u).label} — `:""}WhatsApp Service`})});var i=O($);{var f=d=>{var M=H(),w=O(M);Te(w,()=>e.children??Me),p(d,M)},k=d=>{Xt(d)},x=d=>{Ct(d,{get path(){return n(t)}})},A=d=>{var M=ss(),w=O(M),W=o(w);Ht(W,{get path(){return n(t)}});var P=c(W,2),R=o(P);{let l=V(()=>{var m;return((m=n(u))==null?void 0:m.label)??""});ts(R,{get title(){return n(l)}})}var h=c(R,2),T=o(h);Xe(T,()=>{var l;return(l=g.me)==null?void 0:l.tenant.id},l=>{var m=H(),L=O(m);Te(L,()=>e.children??Me),p(l,m)}),r(h),r(P),r(w);var a=c(w,2);Kt(a,{}),p(d,M)};G(i,d=>{n(v)?d(f):g.ready?g.loggedIn?d(A,-1):d(x,2):d(k,1)})}var I=c(i,2);Qe(I,{});var z=c(I,2);Ye(z,{}),p(s,$),ue()}export{Ps as component,Ms as universal};
