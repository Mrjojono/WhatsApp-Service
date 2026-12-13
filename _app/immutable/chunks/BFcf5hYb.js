var ue=a=>{throw TypeError(a)};var we=(a,e,t)=>e.has(a)||ue("Cannot "+t);var te=(a,e,t)=>(we(a,e,"read from private field"),t?t.call(a):e.get(a)),fe=(a,e,t)=>e.has(a)?ue("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(a):e.set(a,t);import{B as Pe,l as J,s as O,c as D,a as b,d as B,p as A,f as y,b as S,e as N,t as Ne,g as re}from"./grU0k2KE.js";import{e as Se,G as ze,b3 as ce,a3 as K,T as Te,u as _e,q as oe,i as ie,b5 as Ee,ai as Me,Y as be,a as ve,g as _,b as Y,f as M,x as I,y as V,w as je,s as k,c as f,r as u,t as w,bm as de,bn as me,z as Z}from"./CRl5upV_.js";import{i as z,c as ge}from"./DtwwVPI4.js";import{I as W,s as X,e as $,b as L,l as ke,c as G,r as ye,i as Ae,m as De}from"./BJWv2WbO.js";import{i as Fe,j as qe}from"./XcIOYKQr.js";function p(a,e,...t){var s=new Pe(a);Se(()=>{const n=e()??null;s.ensure(n,n&&(r=>n(r,...t)))},ze)}function Le(a,e,t=e){var s=new WeakSet;ce(a,"input",async n=>{var r=n?a.defaultValue:a.value;if(r=se(a)?ne(r):r,t(r),K!==null&&s.add(K),await Te(),r!==(r=e())){var l=a.selectionStart,c=a.selectionEnd,d=a.value.length;if(a.value=r??"",c!==null){var o=a.value.length;l===c&&c===d&&o>d?(a.selectionStart=o,a.selectionEnd=o):(a.selectionStart=l,a.selectionEnd=Math.min(c,o))}}}),(ie&&a.defaultValue!==a.value||_e(e)==null&&a.value)&&(t(se(a)?ne(a.value):a.value),K!==null&&s.add(K)),oe(()=>{var n=e();if(a===document.activeElement){var r=K;if(s.has(r))return}se(a)&&n===ne(a.value)||a.type==="date"&&!n&&!a.value||n!==a.value&&(a.value=n??"")})}const le=new Set;function Na(a,e,t,s,n=s){var r=t.getAttribute("type")==="checkbox",l=a;let c=!1;if(e!==null)for(var d of e)l=l[d]??(l[d]=[]);l.push(t),ce(t,"change",()=>{var o=t.__value;r&&(o=he(l,o,t.checked)),n(o)},()=>n(r?[]:null)),oe(()=>{var o=s();if(ie&&t.defaultChecked!==t.checked){c=!0;return}r?(o=o||[],t.checked=o.includes(t.__value)):t.checked=Ee(t.__value,o)}),Me(()=>{var o=l.indexOf(t);o!==-1&&l.splice(o,1)}),le.has(l)||(le.add(l),be(()=>{l.sort((o,m)=>o.compareDocumentPosition(m)===4?-1:1),le.delete(l)})),be(()=>{if(c){var o;if(r)o=he(l,o,t.checked);else{var m=l.find(i=>i.checked);o=m==null?void 0:m.__value}n(o)}})}function Sa(a,e,t=e){ce(a,"change",s=>{var n=s?a.defaultChecked:a.checked;t(n)}),(ie&&a.defaultChecked!==a.checked||_e(e)==null)&&t(a.checked),oe(()=>{var s=e();a.checked=!!s})}function he(a,e,t){for(var s=new Set,n=0;n<a.length;n+=1)a[n].checked&&s.add(a[n].__value);return t||s.delete(e),Array.from(s)}function se(a){var e=a.type;return e==="number"||e==="range"}function ne(a){return a===""?null:+a}var U;class Be{constructor(){fe(this,U,ve(null))}get current(){return _(te(this,U))}set current(e){Y(te(this,U),e,!0)}ask(e){return new Promise(t=>this.current={...e,resolve:t})}answer(e){var t;(t=this.current)==null||t.resolve(e),this.current=null}}U=new WeakMap;const Q=new Be,za=a=>Q.ask(a);function Re(a,e){const t=J(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const s=[["path",{d:"M20 6 9 17l-5-5"}]];W(a,O({name:"check"},()=>t,{get iconNode(){return s},children:(n,r)=>{var l=D(),c=M(l);X(c,e,"default",{}),b(n,l)},$$slots:{default:!0}}))}function Ie(a,e){const t=J(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const s=[["path",{d:"m15 18-6-6 6-6"}]];W(a,O({name:"chevron-left"},()=>t,{get iconNode(){return s},children:(n,r)=>{var l=D(),c=M(l);X(c,e,"default",{}),b(n,l)},$$slots:{default:!0}}))}function Ve(a,e){const t=J(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const s=[["path",{d:"m9 18 6-6-6-6"}]];W(a,O({name:"chevron-right"},()=>t,{get iconNode(){return s},children:(n,r)=>{var l=D(),c=M(l);X(c,e,"default",{}),b(n,l)},$$slots:{default:!0}}))}function Ge(a,e){const t=J(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const s=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];W(a,O({name:"copy"},()=>t,{get iconNode(){return s},children:(n,r)=>{var l=D(),c=M(l);X(c,e,"default",{}),b(n,l)},$$slots:{default:!0}}))}function Je(a,e){const t=J(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const s=[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]];W(a,O({name:"ellipsis"},()=>t,{get iconNode(){return s},children:(n,r)=>{var l=D(),c=M(l);X(c,e,"default",{}),b(n,l)},$$slots:{default:!0}}))}function Oe(a,e){const t=J(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const s=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];W(a,O({name:"search"},()=>t,{get iconNode(){return s},children:(n,r)=>{var l=D(),c=M(l);X(c,e,"default",{}),b(n,l)},$$slots:{default:!0}}))}function We(a,e){const t=J(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const s=[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]];W(a,O({name:"triangle-alert"},()=>t,{get iconNode(){return s},children:(n,r)=>{var l=D(),c=M(l);X(c,e,"default",{}),b(n,l)},$$slots:{default:!0}}))}function xe(a,e){const t=J(e,["children","$$slots","$$events","$$legacy"]);/**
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
 */const s=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];W(a,O({name:"x"},()=>t,{get iconNode(){return s},children:(n,r)=>{var l=D(),c=M(l);X(c,e,"default",{}),b(n,l)},$$slots:{default:!0}}))}var Xe=y('<button type="button"> </button>'),Ye=y('<span class="count svelte-1x5o32f"> </span>'),He=y('<button type="button"> <!></button>'),Ke=y('<div class="chips svelte-1x5o32f"><!> <!></div>');function Ta(a,e){I(e,!0);let t=A(e,"selected",31,()=>je([])),s=A(e,"multiple",3,!1),n=A(e,"allLabel",3,"Tous");function r(i){var h;const v=t().includes(i);s()?t(v?t().filter(g=>g!==i):[...t(),i]):t(v?[]:[i]),(h=e.onchange)==null||h.call(e,t())}function l(){var i;t([]),(i=e.onchange)==null||i.call(e,t())}var c=Ke(),d=f(c);{var o=i=>{var v=Xe();let h;var g=f(v,!0);u(v),w(()=>{h=L(v,1,"chip svelte-1x5o32f",null,h,{on:t().length===0}),S(g,n())}),N("click",v,l),b(i,v)};z(d,i=>{s()||i(o)})}var m=k(d,2);$(m,17,()=>e.items,i=>i.value,(i,v)=>{var h=He();let g;var x=f(h),P=k(x);{var F=C=>{var T=Ye(),j=f(T,!0);u(T),w(()=>S(j,_(v).count)),b(C,T)};z(P,C=>{_(v).count!==void 0&&C(F)})}u(h),w(C=>{g=L(h,1,"chip svelte-1x5o32f",null,g,C),S(x,`${_(v).value??""} `)},[()=>({on:t().includes(_(v).value)})]),N("click",h,()=>r(_(v).value)),b(i,h)}),u(c),b(a,c),V()}B(["click"]);var Qe=y('<span class="ok svelte-1yjumya"><!></span>'),Ue=y('<button type="button" title="Copier" aria-label="Copier"><!> <!></button>');function Ze(a,e){let t=A(e,"label",3,""),s=ve(!1);async function n(){await navigator.clipboard.writeText(e.value),Y(s,!0),setTimeout(()=>Y(s,!1),1500)}var r=Ue(),l=f(r);{var c=i=>{var v=Qe(),h=f(v);Re(h,{class:"icon-sm"}),u(v),b(i,v)},d=i=>{Ge(i,{class:"icon-sm"})};z(l,i=>{_(s)?i(c):i(d,-1)})}var o=k(l,2);{var m=i=>{var v=Ne();w(()=>S(v,_(s)?"Copié":t())),b(i,v)};z(o,i=>{t()&&i(m)})}u(r),w(()=>L(r,1,ke(t()?"btn-secondary btn-sm":"icon-btn"))),N("click",r,n),b(a,r)}B(["click"]);var pe=y('<div class="footer svelte-32v57s"><!></div>'),$e=y('<div class="overlay svelte-32v57s" role="dialog" aria-modal="true"><button class="backdrop svelte-32v57s" aria-label="Fermer"></button> <div><div class="header svelte-32v57s"><h3 class="title svelte-32v57s"> </h3> <button class="icon-btn" aria-label="Fermer"><!></button></div> <div class="body svelte-32v57s"><!></div> <!></div></div>');function ea(a,e){I(e,!0);let t=A(e,"size",3,"md");var s=D();re("keydown",de,l=>e.open&&l.key==="Escape"&&e.onClose());var n=M(s);{var r=l=>{var c=$e(),d=f(c),o=k(d,2);let m;var i=f(o),v=f(i),h=f(v,!0);u(v);var g=k(v,2),x=f(g);xe(x,{class:"icon"}),u(g),u(i);var P=k(i,2),F=f(P);p(F,()=>e.children??me),u(P);var C=k(P,2);{var T=j=>{var E=pe(),H=f(E);p(H,()=>e.footer),u(E),b(j,E)};z(C,j=>{e.footer&&j(T)})}u(o),u(c),w(()=>{G(c,"aria-label",e.title),m=L(o,1,"card dialog svelte-32v57s",null,m,{sm:t()==="sm",lg:t()==="lg"}),S(h,e.title)}),N("click",d,function(...j){var E;(E=e.onClose)==null||E.apply(this,j)}),N("click",g,function(...j){var E;(E=e.onClose)==null||E.apply(this,j)}),b(l,c)};z(n,l=>{e.open&&l(r)})}b(a,s),V()}B(["click"]);var aa=y('<button class="btn-secondary">Annuler</button> <button> </button>',1),ta=y('<p class="message svelte-193t4hn"> </p>');function Ea(a,e){I(e,!0);const t=Z(()=>Q.current);{const s=l=>{var c=aa(),d=M(c),o=k(d,2),m=f(o,!0);u(o),w(()=>{var i,v;L(o,1,ke((i=_(t))!=null&&i.danger?"btn-danger-solid":"btn-primary")),S(m,((v=_(t))==null?void 0:v.confirmLabel)??"Confirmer")}),N("click",d,()=>Q.answer(!1)),N("click",o,()=>Q.answer(!0)),b(l,c)};let n=Z(()=>!!_(t)),r=Z(()=>{var l;return((l=_(t))==null?void 0:l.title)??""});ea(a,{get open(){return _(n)},get title(){return _(r)},onClose:()=>Q.answer(!1),size:"sm",footer:s,children:(l,c)=>{var d=D(),o=M(d);{var m=i=>{var v=ta(),h=f(v,!0);u(v),w(()=>S(h,_(t).message)),b(i,v)};z(o,i=>{var v;(v=_(t))!=null&&v.message&&i(m)})}b(l,d)},$$slots:{footer:!0,default:!0}})}V()}B(["click"]);var la=y('<p class="subtitle svelte-vvo3ui"> </p>'),sa=y('<div class="footer svelte-vvo3ui"><!></div>'),na=y('<div class="overlay svelte-vvo3ui" role="dialog" aria-modal="true"><button class="backdrop svelte-vvo3ui" aria-label="Fermer"></button> <div><div class="header svelte-vvo3ui"><div class="titles svelte-vvo3ui"><h3 class="title svelte-vvo3ui"> </h3> <!></div> <button class="icon-btn" aria-label="Fermer"><!></button></div> <div class="body svelte-vvo3ui"><!></div> <!></div></div>');function Ma(a,e){I(e,!0);let t=A(e,"title",3,""),s=A(e,"subtitle",3,""),n=A(e,"wide",3,!1);var r=D();re("keydown",de,d=>e.open&&d.key==="Escape"&&e.onClose());var l=M(r);{var c=d=>{var o=na(),m=f(o),i=k(m,2);let v;var h=f(i),g=f(h),x=f(g),P=f(x,!0);u(x);var F=k(x,2);{var C=R=>{var q=la(),ae=f(q,!0);u(q),w(()=>S(ae,s())),b(R,q)};z(F,R=>{s()&&R(C)})}u(g);var T=k(g,2),j=f(T);xe(j,{class:"icon"}),u(T),u(h);var E=k(h,2),H=f(E);p(H,()=>e.children??me),u(E);var ee=k(E,2);{var Ce=R=>{var q=sa(),ae=f(q);p(ae,()=>e.footer),u(q),b(R,q)};z(ee,R=>{e.footer&&R(Ce)})}u(i),u(o),w(()=>{G(o,"aria-label",t()),v=L(i,1,"panel svelte-vvo3ui",null,v,{wide:n()}),S(P,t())}),N("click",m,function(...R){var q;(q=e.onClose)==null||q.apply(this,R)}),N("click",T,function(...R){var q;(q=e.onClose)==null||q.apply(this,R)}),b(d,o)};z(l,d=>{e.open&&d(c)})}b(a,r),V()}B(["click"]);var ra=y('<button role="menuitem"><!> </button>'),ca=y('<div class="card list svelte-1saa0ko" role="menu"></div>'),oa=y('<div class="menu svelte-1saa0ko"><button class="icon-btn"><!></button> <!></div>');function ja(a,e){I(e,!0);let t=A(e,"label",3,"Actions"),s=ve(!1);function n(m){Y(s,!1),m.onSelect()}var r=oa();re("click",de,()=>Y(s,!1));var l=f(r),c=f(l);Je(c,{class:"icon"}),u(l);var d=k(l,2);{var o=m=>{var i=ca();$(i,21,()=>e.items.filter(v=>!v.hidden),v=>v.label,(v,h)=>{var g=ra();let x;var P=f(g);{var F=T=>{var j=D(),E=M(j);ge(E,()=>_(h).icon,(H,ee)=>{ee(H,{class:"icon-sm"})}),b(T,j)};z(P,T=>{_(h).icon&&T(F)})}var C=k(P,1,!0);u(g),w(()=>{x=L(g,1,"item svelte-1saa0ko",null,x,{danger:_(h).danger}),S(C,_(h).label)}),N("click",g,()=>n(_(h))),b(v,g)}),u(i),b(m,i)};z(d,m=>{_(s)&&m(o)})}u(r),w(()=>{G(l,"aria-label",t()),G(l,"aria-expanded",_(s))}),N("click",l,m=>{m.stopPropagation(),Y(s,!_(s))}),b(a,r),V()}B(["click"]);var ia=y('<div class="pager svelte-f7rahb"><button class="icon-btn" aria-label="Page précédente"><!></button> <span> </span> <button class="icon-btn" aria-label="Page suivante"><!></button></div>'),va=y('<div class="pagination svelte-f7rahb"><span> </span> <!></div>');function Aa(a,e){I(e,!0);const t=Z(()=>e.total===void 0?"":`${e.total} résultat${e.total>1?"s":""}`);var s=D(),n=M(s);{var r=l=>{var c=va(),d=f(c),o=f(d,!0);u(d);var m=k(d,2);{var i=v=>{var h=ia(),g=f(h),x=f(g);Ie(x,{class:"icon"}),u(g);var P=k(g,2),F=f(P);u(P);var C=k(P,2),T=f(C);Ve(T,{class:"icon"}),u(C),u(h),w(()=>{g.disabled=e.page<=1,S(F,`${e.page??""} / ${e.totalPages??""}`),C.disabled=e.page>=e.totalPages}),N("click",g,()=>e.onPageChange(e.page-1)),N("click",C,()=>e.onPageChange(e.page+1)),b(v,h)};z(m,v=>{e.totalPages>1&&v(i)})}u(c),w(()=>S(o,_(t))),b(l,c)};z(n,l=>{(e.totalPages>1||e.total!==void 0)&&l(r)})}b(a,s),V()}B(["click"]);var da=y('<div class="search svelte-c2kcm7"><span class="glyph svelte-c2kcm7"><!></span> <input class="input field svelte-c2kcm7" type="search"/></div>');function Da(a,e){I(e,!0);let t=A(e,"value",15,""),s=A(e,"placeholder",3,"Rechercher");var n=da(),r=f(n),l=f(r);Oe(l,{class:"icon"}),u(r);var c=k(r,2);ye(c),u(n),w(()=>G(c,"placeholder",s())),N("input",c,function(...d){var o;(o=e.oninput)==null||o.apply(this,d)}),Le(c,t),b(a,n),V()}B(["input"]);var ua=y('<button class="dismiss svelte-1fyy77y"> </button>'),fa=y('<div class="card reveal svelte-1fyy77y"><p class="message svelte-1fyy77y"><span class="warn svelte-1fyy77y"><!></span> </p> <div class="secret svelte-1fyy77y"><code class="value svelte-1fyy77y"> </code> <!></div> <!></div>');function Fa(a,e){let t=A(e,"dismissLabel",3,"J'ai copié la clé");var s=fa(),n=f(s),r=f(n),l=f(r);We(l,{class:"icon"}),u(r);var c=k(r,1,!0);u(n);var d=k(n,2),o=f(d),m=f(o,!0);u(o);var i=k(o,2);Ze(i,{get value(){return e.secret},label:"Copier"}),u(d);var v=k(d,2);{var h=g=>{var x=ua(),P=f(x,!0);u(x),w(()=>S(P,t())),N("click",x,function(...F){var C;(C=e.onDismiss)==null||C.apply(this,F)}),b(g,x)};z(v,g=>{e.onDismiss&&g(h)})}u(s),w(()=>{S(c,e.message),S(m,e.secret)}),b(a,s)}B(["click"]);var ba=y('<button type="button" role="tab"><!> </button>'),ha=y('<div role="tablist"></div>');function qa(a,e){I(e,!0);let t=A(e,"value",15),s=A(e,"stretch",3,!1);function n(c){var d;t(c),(d=e.onchange)==null||d.call(e,c)}var r=ha();let l;$(r,21,()=>e.options,c=>c.id,(c,d)=>{var o=ba();let m;var i=f(o);{var v=g=>{var x=D(),P=M(x);ge(P,()=>_(d).icon,(F,C)=>{C(F,{class:"icon-sm"})}),b(g,x)};z(i,g=>{_(d).icon&&g(v)})}var h=k(i,1,!0);u(o),w(()=>{m=L(o,1,"tab svelte-nqoa8j",null,m,{active:t()===_(d).id}),G(o,"aria-selected",t()===_(d).id),S(h,_(d).label)}),N("click",o,()=>n(_(d).id)),b(c,o)}),u(r),w(()=>l=L(r,1,"segmented svelte-nqoa8j",null,l,{stretch:s()})),b(a,r),V()}B(["click"]);var _a=y("<button> </button>"),ma=y('<div class="stack svelte-7eblfj" aria-live="polite"></div>');function La(a,e){I(e,!1),Ae();var t=ma();$(t,5,()=>qe,s=>s.id,(s,n)=>{var r=_a();let l;var c=f(r,!0);u(r),w(()=>{l=L(r,1,"toast svelte-7eblfj",null,l,{success:_(n).type==="success",error:_(n).type==="error"}),S(c,_(n).message)}),N("click",r,()=>Fe(_(n).id)),b(s,r)}),u(t),b(a,t),V()}B(["click"]);var ga=y('<label class="toggle svelte-1dbwn3b"><input type="checkbox" class="sr-only"/> <span></span> <span></span></label>');function Ba(a,e){I(e,!0);var t=ga(),s=f(t);ye(s);var n=k(s,2);let r;var l=k(n,2);let c;u(t),w(()=>{G(t,"title",e.label),De(s,e.checked),G(s,"aria-label",e.label),r=L(n,1,"track svelte-1dbwn3b",null,r,{on:e.checked}),c=L(l,1,"thumb svelte-1dbwn3b",null,c,{on:e.checked})}),N("change",s,()=>e.onchange(!e.checked)),b(a,t),V()}B(["change"]);export{Ze as C,Ma as D,ea as M,Aa as P,qa as S,We as T,xe as X,Da as a,Sa as b,za as c,Le as d,Fa as e,Ta as f,Ba as g,Na as h,ja as i,Re as j,Ea as k,La as l,p as s};
