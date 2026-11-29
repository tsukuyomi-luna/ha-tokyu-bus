/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
const e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=/* @__PURE__ */ new WeakMap;var i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}};const a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:ee,getOwnPropertySymbols:te,getPrototypeOf:ne}=Object,f=globalThis,re=f.trustedTypes,ie=re?re.emptyScript:``,ae=f.reactiveElementPolyfillSupport,p=(e,t)=>e,m={toAttribute(e,t){
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
switch(t){case Boolean:e=e?ie:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},oe=(e,t)=>!l(e,t),se={attribute:!0,type:String,converter:m,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol(`metadata`),f.litPropertyMetadata??=/* @__PURE__ */ new WeakMap;var h=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??se}static _$Ei(){if(this.hasOwnProperty(p(`elementProperties`)))return;let e=ne(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(p(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(p(`properties`))){let e=this.properties,t=[...ee(e),...te(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=/* @__PURE__ */ new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=/* @__PURE__ */ new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=/* @__PURE__ */ new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=/* @__PURE__ */ new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?m:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?m:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??oe)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=/* @__PURE__ */ new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=/* @__PURE__ */ new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=/* @__PURE__ */ new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};h.elementStyles=[],h.shadowRootOptions={mode:`open`},h[p(`elementProperties`)]=/* @__PURE__ */ new Map,h[p(`finalized`)]=/* @__PURE__ */ new Map,ae?.({ReactiveElement:h}),(f.reactiveElementVersions??=[]).push(`2.1.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
const g=globalThis,_=e=>e,v=g.trustedTypes,y=v?v.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,ce=`$lit$`,b=`lit$${Math.random().toFixed(9).slice(2)}$`,le=`?`+b,ue=`<${le}>`,x=document,S=()=>x.createComment(``),C=e=>e===null||typeof e!=`object`&&typeof e!=`function`,w=Array.isArray,de=e=>w(e)||typeof e?.[Symbol.iterator]==`function`,T=`[ 	
\f\r]`,E=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,D=/-->/g,O=/>/g,k=RegExp(`>|${T}(?:([^\\s"'>=/]+)(${T}*=${T}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),fe=/'/g,pe=/"/g,me=/^(?:script|style|textarea|title)$/i,A=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),j=Symbol.for(`lit-noChange`),M=Symbol.for(`lit-nothing`),N=/* @__PURE__ */ new WeakMap,P=x.createTreeWalker(x,129);function F(e,t){if(!w(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return y===void 0?t:y.createHTML(t)}const he=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=E;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===E?c[1]===`!--`?o=D:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=k):(me.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=k):o=O:o===k?c[0]===`>`?(o=i??E,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?k:c[3]===`"`?pe:fe):o===pe||o===fe?o=k:o===D||o===O?o=E:(o=k,i=void 0);let d=o===k&&e[t+1].startsWith(`/>`)?` `:``;a+=o===E?n+ue:l>=0?(r.push(s),n.slice(0,l)+ce+n.slice(l)+b+d):n+b+(l===-2?t:d)}return[F(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]};var I=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=he(t,n);if(this.el=e.createElement(l,r),P.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=P.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(ce)){let t=u[o++],n=i.getAttribute(e).split(b),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?_e:r[1]===`?`?ve:r[1]===`@`?ye:z}),i.removeAttribute(e)}else e.startsWith(b)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(me.test(i.tagName)){let e=i.textContent.split(b),t=e.length-1;if(t>0){i.textContent=v?v.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],S()),P.nextNode(),c.push({type:2,index:++a});i.append(e[t],S())}}}else if(i.nodeType===8){if(i.data===le)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(b,e+1))!==-1;)c.push({type:7,index:a}),e+=b.length-1}}a++}}static createElement(e,t){let n=x.createElement(`template`);return n.innerHTML=e,n}};function L(e,t,n=e,r){if(t===j)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=C(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=L(e,i._$AS(e,t.values),i,r)),t}var ge=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??x).importNode(t,!0);P.currentNode=r;let i=P.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new R(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new be(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=P.nextNode(),a++)}return P.currentNode=x,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},R=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=M,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=L(this,e,t),C(e)?e===M||e==null||e===``?(this._$AH!==M&&this._$AR(),this._$AH=M):e!==this._$AH&&e!==j&&this._(e):e._$litType$===void 0?e.nodeType===void 0?de(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==M&&C(this._$AH)?this._$AA.nextSibling.data=e:this.T(x.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=I.createElement(F(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new ge(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=N.get(e.strings);return t===void 0&&N.set(e.strings,t=new I(e)),t}k(t){w(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(S()),this.O(S()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=_(e).nextSibling;_(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},z=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=M,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(/* @__PURE__ */ new String),this.strings=n):this._$AH=M}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=L(this,e,t,0),a=!C(e)||e!==this._$AH&&e!==j,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=L(this,r[n+o],t,o),s===j&&(s=this._$AH[o]),a||=!C(s)||s!==this._$AH[o],s===M?e=M:e!==M&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===M?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},_e=class extends z{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===M?void 0:e}},ve=class extends z{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==M)}},ye=class extends z{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=L(this,e,t,0)??M)===j)return;let n=this._$AH,r=e===M&&n!==M||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==M&&(n===M||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},be=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){L(this,e)}};(0,g.litHtmlPolyfillSupport)?.(I,R),(g.litHtmlVersions??=[]).push(`3.3.3`);const xe=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new R(t.insertBefore(S(),e),e,void 0,n??{})}return i._$AI(e),i},B=globalThis
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
;var V=class extends h{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=xe(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return j}};V._$litElement$=!0,V.finalized=!0,B.litElementHydrateSupport?.({LitElement:V}),(0,B.litElementPolyfillSupport)?.({LitElement:V}),(B.litElementVersions??=[]).push(`4.2.2`);const Se={lang:void 0,message:void 0,abortEarly:void 0,abortPipeEarly:void 0};/* @__NO_SIDE_EFFECTS__ */
function H(e){return e?{lang:e?.lang??void 0,message:e?.message,abortEarly:e?.abortEarly??void 0,abortPipeEarly:e?.abortPipeEarly??void 0}:Se}/* @__NO_SIDE_EFFECTS__ */
function U(e){let t=typeof e;return t===`string`?`"${e}"`:t===`number`||t===`bigint`||t===`boolean`?`${e}`:t===`object`||t===`function`?(e&&Object.getPrototypeOf(e)?.constructor?.name)??`null`:t}function W(e,t,n,r,i){let a=i&&`input`in i?i.input:n.value,o=i?.expected??e.expects??null,s=i?.received??/* @__PURE__ */ U(a),c={kind:e.kind,type:e.type,input:a,expected:o,received:s,message:`Invalid ${t}: ${o?`Expected ${o} but r`:`R`}eceived ${s}`,requirement:e.requirement,path:i?.path,issues:i?.issues,lang:r.lang,abortEarly:r.abortEarly,abortPipeEarly:r.abortPipeEarly},l=e.kind===`schema`,u=i?.message??e.message??(e.reference,c.lang,void 0)??(l?(c.lang,void 0):null)??r.message??(c.lang,void 0);u!==void 0&&(c.message=typeof u==`function`?u(c):u),l&&(n.typed=!1),n.issues?n.issues.push(c):n.issues=[c]}/* @__NO_SIDE_EFFECTS__ */
function Ce(e,t){let n=[...new Set(e)];return n.length>1?`(${n.join(` ${t} `)})`:n[0]??`never`}function G(e){return e[`~standard`]={version:1,vendor:`valibot`,validate:t=>e[`~run`]({value:t},/* @__PURE__ */ H())},e}/* @__NO_SIDE_EFFECTS__ */
function we(e){if(e.path){let t=``;for(let n of e.path)if(typeof n.key==`string`||typeof n.key==`number`)t+=t?`.${n.key}`:n.key;else return null;return t}return null}const Te=/^\d{4}-(?:0[1-9]|1[0-2])-(?:[12]\d|0[1-9]|3[01])[T ](?:0\d|1\d|2[0-3])(?::[0-5]\d){2}(?:\.\d{1,9})?(?:Z| ?[+-](?:0\d|1\d|2[0-3])(?::?[0-5]\d)?)$/u;/* @__NO_SIDE_EFFECTS__ */
function K(e){return{kind:`validation`,type:`iso_timestamp`,reference:K,async:!1,expects:null,requirement:Te,message:e,"~run"(e,t){return e.typed&&!this.requirement.test(e.value)&&W(this,`timestamp`,e,t),e}}}/* @__NO_SIDE_EFFECTS__ */
function Ee(e,t,n){return typeof e.fallback==`function`?e.fallback(t,n):e.fallback}/* @__NO_SIDE_EFFECTS__ */
function q(e,t,n){return typeof e.default==`function`?e.default(t,n):e.default}/* @__NO_SIDE_EFFECTS__ */
function J(e,t){return G({kind:`schema`,type:`array`,reference:J,expects:`Array`,async:!1,item:e,message:t,"~run"(e,t){let n=e.value;if(Array.isArray(n)){e.typed=!0,e.value=[];for(let r=0;r<n.length;r++){let i=n[r],a=this.item[`~run`]({value:i},t);if(a.issues){let o={type:`array`,origin:`value`,input:n,key:r,value:i};for(let t of a.issues)t.path?t.path.unshift(o):t.path=[o],e.issues?.push(t);if(e.issues||=a.issues,t.abortEarly){e.typed=!1;break}}a.typed||(e.typed=!1),e.value.push(a.value)}}else W(this,`type`,e,t);return e}})}/* @__NO_SIDE_EFFECTS__ */
function De(e,t){return G({kind:`schema`,type:`nullable`,reference:De,expects:`(${e.expects} | null)`,async:!1,wrapped:e,default:t,"~run"(e,t){return e.value===null&&(this.default!==void 0&&(e.value=/* @__PURE__ */ q(this,e,t)),e.value===null)?(e.typed=!0,e):this.wrapped[`~run`](e,t)}})}/* @__NO_SIDE_EFFECTS__ */
function Y(e){return G({kind:`schema`,type:`number`,reference:Y,expects:`number`,async:!1,message:e,"~run"(e,t){return typeof e.value==`number`&&!isNaN(e.value)?e.typed=!0:W(this,`type`,e,t),e}})}/* @__NO_SIDE_EFFECTS__ */
function X(e,t){return G({kind:`schema`,type:`object`,reference:X,expects:`Object`,async:!1,entries:e,message:t,"~run"(e,t){let n=e.value;if(n&&typeof n==`object`){e.typed=!0,e.value={};for(let r in this.entries){let i=this.entries[r];if(r in n||(i.type===`exact_optional`||i.type===`optional`||i.type===`nullish`)&&i.default!==void 0){let a=r in n?n[r]:/* @__PURE__ */ q(i),o=i[`~run`]({value:a},t);if(o.issues){let i={type:`object`,origin:`value`,input:n,key:r,value:a};for(let t of o.issues)t.path?t.path.unshift(i):t.path=[i],e.issues?.push(t);if(e.issues||=o.issues,t.abortEarly){e.typed=!1;break}}o.typed||(e.typed=!1),e.value[r]=o.value}else if(i.fallback!==void 0)e.value[r]=/* @__PURE__ */ Ee(i);else if(i.type!==`exact_optional`&&i.type!==`optional`&&i.type!==`nullish`&&(W(this,`key`,e,t,{input:void 0,expected:`"${r}"`,path:[{type:`object`,origin:`key`,input:n,key:r,value:n[r]}]}),t.abortEarly))break}}else W(this,`type`,e,t);return e}})}/* @__NO_SIDE_EFFECTS__ */
function Z(e,t){return G({kind:`schema`,type:`optional`,reference:Z,expects:`(${e.expects} | undefined)`,async:!1,wrapped:e,default:t,"~run"(e,t){return e.value===void 0&&(this.default!==void 0&&(e.value=/* @__PURE__ */ q(this,e,t)),e.value===void 0)?(e.typed=!0,e):this.wrapped[`~run`](e,t)}})}/* @__NO_SIDE_EFFECTS__ */
function Oe(e,t){return G({kind:`schema`,type:`picklist`,reference:Oe,expects:/* @__PURE__ */ Ce(e.map(U),`|`),async:!1,options:e,message:t,"~run"(e,t){return this.options.includes(e.value)?e.typed=!0:W(this,`type`,e,t),e}})}/* @__NO_SIDE_EFFECTS__ */
function Q(e){return G({kind:`schema`,type:`string`,reference:Q,expects:`string`,async:!1,message:e,"~run"(e,t){return typeof e.value==`string`?e.typed=!0:W(this,`type`,e,t),e}})}/* @__NO_SIDE_EFFECTS__ */
function ke(...e){return G({...e[0],pipe:e,"~run"(t,n){for(let r of e)if(r.kind!==`metadata`){if(t.issues&&(r.kind===`schema`||r.kind===`transformation`)){t.typed=!1;break}t.issues&&(n.abortEarly||n.abortPipeEarly)||(t=r[`~run`](t,n))}return t}})}/* @__NO_SIDE_EFFECTS__ */
function $(e,t,n){let r=e[`~run`]({value:t},/* @__PURE__ */ H(n));return{typed:r.typed,success:!r.issues,output:r.value,issues:r.issues}}/* @__NO_SIDE_EFFECTS__ */
function Ae(e){let t=``;for(let n of e){t&&(t+=`
`),t+=`× ${n.message}`;let e=/* @__PURE__ */ we(n);e&&(t+=`\n  → at ${e}`)}return t}const je=/* @__PURE__ */ X({retrieved_at:/* @__PURE__ */ ke(/* @__PURE__ */ Q(),/* @__PURE__ */ K()),poll_seconds:/* @__PURE__ */ Y(),buses:/* @__PURE__ */ J(/* @__PURE__ */ X({time_left:/* @__PURE__ */ Y(),congestion_level:/* @__PURE__ */ Oe([`LOW`,`NORMAL`,`HIGH`,`UNCLEAR`,`UNKNOWN`])})),stops:/* @__PURE__ */ De(/* @__PURE__ */ J(/* @__PURE__ */ X({status:/* @__PURE__ */ Q(),stop:/* @__PURE__ */ X({name:/* @__PURE__ */ Q()})})))}),Me=/* @__PURE__ */ ke(/* @__PURE__ */ Q(),/* @__PURE__ */ K());function Ne(e){if(e===void 0||e.state===`unavailable`)return;let t=/* @__PURE__ */ $(je,e.attributes);return t.success?t.output:void 0}function Pe(e){let t=/* @__PURE__ */ $(Me,e?.state);return t.success?Date.parse(t.output):void 0}const Fe=/* @__PURE__ */ X({entity:/* @__PURE__ */ Q(),schedule_entity:/* @__PURE__ */ Q(),title:/* @__PURE__ */ Q(),route:/* @__PURE__ */ Q(),start_script:/* @__PURE__ */ Z(/* @__PURE__ */ Q()),stop_script:/* @__PURE__ */ Z(/* @__PURE__ */ Q()),test_script:/* @__PURE__ */ Z(/* @__PURE__ */ Q())});var Ie=class extends Error{constructor(e,t){super(e,t),this.name=`CardConfigError`}};function Le(e){let t=/* @__PURE__ */ $(Fe,e);if(!t.success)throw new Ie(`Invalid card configuration: ${/* @__PURE__ */ Ae(t.issues)}.`);return t.output}const Re=`Asia/Tokyo`,ze=7200,Be={LOW:`空いている`,NORMAL:`普通`,HIGH:`混雑`,UNCLEAR:`不明`,UNKNOWN:`不明`},Ve=new Intl.DateTimeFormat(`ja-JP`,{timeZone:Re,hour:`2-digit`,minute:`2-digit`}),He=new Intl.DateTimeFormat(`ja-JP`,{timeZone:Re,dateStyle:`short`}),Ue={next:` · 次`,passed:` · 通過`,upcoming:``};function We({bus:e,departureMs:t,nowMs:n}){let r=e!==void 0&&Ke(e,n)?e:void 0,i=r===void 0?void 0:t,a=i===void 0?void 0:Math.ceil((i-n)/1e3),o=r?.buses[0],s=r===void 0?[]:Ye(r.stops??[]);return{clock:i===void 0?`—`:Ve.format(i),countdown:i===void 0||a===void 0?``:Je(a,qe(i,n)),arrival:o===void 0?`情報なし`:`約${o.time_left}分`,congestion:o===void 0?`—`:Be[o.congestion_level],updated:r===void 0?`更新できていません`:`${Math.max(0,Math.floor(Ge(r,n)))}秒前に取得`,stops:s,notice:Ze(r,s),startEnabled:a!==void 0&&a>0&&a<=ze,startHint:a!==void 0&&a>ze?`発車予定の2時間前から表示できます`:``}}function Ge(e,t){return(t-Date.parse(e.retrieved_at))/1e3}function Ke(e,t){let n=Math.max(120,e.poll_seconds*3);return Ge(e,t)<=n}function qe(e,t){return He.format(e)===He.format(t)}function Je(e,t){return e<0?`予定時刻を過ぎました`:t?e>=3600?`あと${Math.floor(e/3600)}時間${Math.floor(e%3600/60)}分`:`あと${Math.floor(e/60)}:${String(e%60).padStart(2,`0`)}`:`翌日以降`}function Ye(e){let t=e.findIndex(e=>e.status===`NEXT`);return t===-1?[]:e.slice(Math.max(0,t-1),t+3).map(e=>{let t=Xe(e.status);return{kind:t,label:`${e.stop.name}${Ue[t]}`}})}function Xe(e){switch(e){case`NEXT`:return`next`;case`PASSED`:return`passed`;default:return`upcoming`}}function Ze(e,t){return e===void 0?`接近情報を取得できません`:e.buses.length===0?`接近情報なし`:t.length===0?`停留所位置は未取得`:``}const Qe=o`
	:host {
		display: block;
	}
	ha-card {
		display: block;
		overflow: hidden;
		border: 1px solid var(--divider-color);
		border-radius: 18px;
		background: var(--ha-card-background, var(--card-background-color));
		color: var(--primary-text-color);
	}
	.wrap {
		padding: 22px;
	}
	header {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.badge {
		background: var(--primary-color);
		color: var(--text-primary-color, #fff);
		padding: 6px 10px;
		border-radius: 7px;
		font-weight: 750;
	}
	.route {
		font-size: 14px;
		line-height: 1.6;
		overflow-wrap: anywhere;
	}
	.muted {
		color: var(--secondary-text-color);
		font-size: 12px;
	}
	.timeblock {
		display: flex;
		align-items: baseline;
		gap: 12px;
		margin: 22px 0 18px;
		flex-wrap: wrap;
	}
	.clock {
		font-size: 44px;
		letter-spacing: -1px;
		font-weight: 750;
		font-variant-numeric: tabular-nums;
	}
	.count {
		font-size: 17px;
		font-variant-numeric: tabular-nums;
	}
	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		border-top: 1px solid var(--divider-color);
		border-bottom: 1px solid var(--divider-color);
		gap: 16px;
		padding: 16px 0;
	}
	.value {
		margin-top: 5px;
		font-size: 18px;
		overflow-wrap: anywhere;
	}
	.track {
		margin: 18px 0;
		padding: 0;
		list-style: none;
	}
	.track li {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 35px;
		font-size: 14px;
	}
	.dot {
		width: 9px;
		height: 9px;
		border: 2px solid var(--divider-color);
		border-radius: 50%;
		flex-shrink: 0;
	}
	.next .dot {
		background: var(--primary-color);
		border-color: var(--primary-color);
	}
	.next {
		font-weight: 750;
	}
	.passed {
		color: var(--secondary-text-color);
	}
	footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
	}
	button {
		font: inherit;
		font-size: 13px;
		padding: 10px 12px;
		border-radius: 8px;
		border: 1px solid var(--divider-color);
		color: var(--primary-text-color);
		background: transparent;
		cursor: pointer;
	}
	button:focus-visible {
		outline: 2px solid var(--primary-color);
		outline-offset: 2px;
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	.buttons {
		display: flex;
		gap: 6px;
	}
	.error {
		color: var(--error-color);
		font-size: 13px;
		margin-top: 8px;
	}
	[hidden] {
		display: none !important;
	}
	@media (max-width: 350px) {
		.wrap {
			padding: 16px;
		}
		.clock {
			font-size: 38px;
		}
		.value {
			font-size: 16px;
		}
	}
`,$e={next:`next`,passed:`passed`,upcoming:``};var et=class extends V{static styles=Qe;static properties={hass:{attribute:!1},config:{state:!0},sendFailed:{state:!0}};#e;constructor(){super(),this.sendFailed=!1}setConfig(e){this.config=Le(e)}connectedCallback(){super.connectedCallback(),this.#e=setInterval(()=>{this.requestUpdate()},1e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.#e),this.#e=void 0}getCardSize(){return 5}render(){let{config:e,hass:t}=this;if(e===void 0||t===void 0)return M;let n=We({bus:Ne(t.states[e.entity]),departureMs:Pe(t.states[e.schedule_entity]),nowMs:Date.now()});return A`
			<ha-card>
				<div class="wrap">
					<header>
						<span class="badge">${e.route}</span>
						<div class="route">${e.title}</div>
					</header>
					<div class="timeblock">
						<div>
							<div class="muted">発車予定 · 時刻表</div>
							<span class="clock">${n.clock}</span>
						</div>
						<span class="count">${n.countdown}</span>
					</div>
					<div class="grid">
						<div>
							<div class="muted">実車の到着見込み</div>
							<div class="value arrival">${n.arrival}</div>
						</div>
						<div>
							<div class="muted">混雑</div>
							<div class="value crowd">${n.congestion}</div>
						</div>
					</div>
					<ol class="track" aria-label="バスの通過状況">
						${n.stops.map(e=>A`
								<li class=${$e[e.kind]}>
									<span class="dot" aria-hidden="true"></span>
									<span>${e.label}</span>
								</li>
							`)}
					</ol>
					<p class="empty muted" ?hidden=${n.notice===``}>${n.notice}</p>
					<footer>
						<span class="updated muted">${n.updated}</span>
						${this.#t(e,n)}
					</footer>
					<div class="error" role="status">${this.sendFailed?`送信できませんでした`:``}</div>
				</div>
			</ha-card>
		`}#t(e,t){return A`
			<div class="buttons">
				<button
					class="start"
					aria-label="スマホのライブアクティビティを開始"
					?hidden=${e.start_script===void 0}
					?disabled=${!t.startEnabled}
					title=${t.startHint}
					@click=${()=>this.#n(e.start_script)}
				>
					スマホに表示
				</button>
				<button
					class="test"
					aria-label="2分間のライブアクティビティ表示テスト"
					?hidden=${e.test_script===void 0}
					@click=${()=>this.#n(e.test_script)}
				>
					表示テスト
				</button>
				<button
					class="stop"
					aria-label="ライブアクティビティを終了"
					?hidden=${e.stop_script===void 0}
					@click=${()=>this.#n(e.stop_script)}
				>
					終了
				</button>
			</div>
		`}async#n(e){let{hass:t}=this;if(e!==void 0&&t!==void 0){this.sendFailed=!1;try{await t.callService(`script`,`turn_on`,{entity_id:e})}catch{this.sendFailed=!0}}}};customElements.define(`tokyu-bus-card`,et),window.customCards??=[],window.customCards.push({type:`tokyu-bus-card`,name:`Tokyu Bus`,description:`発車予定と接近情報`});