// Headless run of Valley Lift: fake DOM, canvas, WebGL2, audio and gamepad, then drives menus and play.
import fs from 'fs';import vm from 'vm';
const html=fs.readFileSync(new URL('../build/valley-lift.html',import.meta.url),'utf8');
const lines=JSON.parse(html.match(/<script type="application\/json" id="game-lines">([\s\S]*?)<\/script>/)[1]);
const game=fs.readFileSync(new URL('../build/game.js',import.meta.url),'utf8');
const LANGQ='';const W0=1920,H0=1440;
const errors=[];const log=(...a)=>console.log(...a);
// universal stub: any property, any call
const U=new Proxy(function(){},{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k==='length')return 0;if(k==='value'||k==='currentTime')return 0;return U},apply(){return U},construct(){return U},set(){return true}});
const consts={};let cn=1;
class WebGLTexture{}class WebGLFramebuffer{}class WebGLRenderbuffer{}
const glCalls={};
// a fake WebGL2 that records buffers, vertex arrays, programs and uniforms, and keeps the draws of one frame when asked
let CAPTURE=false;const DRAWS=[];
const S_={buf:{ARRAY_BUFFER:null,ELEMENT_ARRAY_BUFFER:null},vao:null,prog:null,fb:null};
const defVAO={attr:{},el:null};
let bufId=1;
const unifNames=src=>{const out=[];for(const m of src.matchAll(/uniform\s+\w+\s+([^;]+);/g))for(const n of m[1].split(','))out.push(n.trim().replace(/\[.*$/,''));return out};
const GLimpl={
  getParameter:p=>p===consts.MAX_SAMPLES?4:4096,getShaderParameter:()=>true,getShaderInfoLog:()=>'',getProgramInfoLog:()=>'',
  getProgramParameter:(p,q)=>q===consts.ACTIVE_UNIFORMS?p.unifs.length:true,getActiveUniform:(p,i)=>({name:p.unifs[i]}),
  getUniformLocation:(p,n)=>({name:n.replace(/\[0\]$/,''),p}),getAttribLocation:()=>0,getUniformBlockIndex:()=>0,isContextLost:()=>false,
  checkFramebufferStatus:()=>GL.FRAMEBUFFER_COMPLETE,getExtension:()=>GL,getSupportedExtensions:()=>[],getContextAttributes:()=>({}),
  createTexture:()=>new WebGLTexture(),createFramebuffer:()=>new WebGLFramebuffer(),createRenderbuffer:()=>new WebGLRenderbuffer(),
  createShader:t=>({t,src:''}),shaderSource:(s,src)=>{s.src=src},createProgram:()=>({sh:[],unifs:[],U:{}}),attachShader:(p,s)=>p.sh.push(s),
  linkProgram:p=>{p.unifs=[...new Set(p.sh.flatMap(s=>unifNames(s.src)))];p.vs=p.sh[0].src;p.fs=p.sh[1].src},useProgram:p=>{S_.prog=p},
  createBuffer:()=>({id:bufId++,data:null}),bindBuffer:(t,b)=>{const k=t===GL.ELEMENT_ARRAY_BUFFER?'ELEMENT_ARRAY_BUFFER':'ARRAY_BUFFER';S_.buf[k]=b;if(k==='ELEMENT_ARRAY_BUFFER')(S_.vao||defVAO).el=b},
  bufferData:(t,d,u)=>{const b=t===GL.ELEMENT_ARRAY_BUFFER?S_.buf.ELEMENT_ARRAY_BUFFER:S_.buf.ARRAY_BUFFER;if(!b)return;if(typeof d==='number')b.data=new ArrayBuffer(d);else b.data=d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength);b.el=t===GL.ELEMENT_ARRAY_BUFFER},
  bufferSubData:(t,off,d)=>{const b=t===GL.ELEMENT_ARRAY_BUFFER?S_.buf.ELEMENT_ARRAY_BUFFER:S_.buf.ARRAY_BUFFER;if(!b||!b.data)return;new Uint8Array(b.data).set(new Uint8Array(d.buffer,d.byteOffset,d.byteLength),off)},
  createVertexArray:()=>({attr:{},el:null}),bindVertexArray:v=>{S_.vao=v},
  vertexAttribPointer:(i,size,type,norm,stride,off)=>{const v=S_.vao||defVAO;v.attr[i]=Object.assign(v.attr[i]||{},{buf:S_.buf.ARRAY_BUFFER,size,stride,off,div:(v.attr[i]&&v.attr[i].div)||0})},
  vertexAttribDivisor:(i,d)=>{const v=S_.vao||defVAO;v.attr[i]=Object.assign(v.attr[i]||{},{div:d})},
  bindFramebuffer:(t,f)=>{S_.fb=f},
  uniformMatrix4fv:(l,tr,d)=>{if(l)l.p.U[l.name]=Float32Array.from(d)},
  drawArrays:(m,first,count)=>{if(CAPTURE)DRAWS.push({kind:'arr',prog:S_.prog,U:snapU(S_.prog),vao:S_.vao,first,count,inst:1})},
  drawElements:(m,count,type,off)=>{if(CAPTURE)DRAWS.push({kind:'el',prog:S_.prog,U:snapU(S_.prog),vao:S_.vao,count,off,inst:1})},
  drawArraysInstanced:(m,first,count,n)=>{if(CAPTURE)DRAWS.push({kind:'arr',prog:S_.prog,U:snapU(S_.prog),vao:S_.vao,first,count,inst:n})},
  drawElementsInstanced:(m,count,type,off,n)=>{if(CAPTURE)DRAWS.push({kind:'el',prog:S_.prog,U:snapU(S_.prog),vao:S_.vao,count,off,inst:n})}
};
for(const n of['uniform1f','uniform1i','uniform2f','uniform3f','uniform4f'])GLimpl[n]=(l,...a)=>{if(l)l.p.U[l.name]=a};
for(const n of['uniform1fv','uniform2fv','uniform3fv','uniform4fv','uniform1iv'])GLimpl[n]=(l,d)=>{if(l)l.p.U[l.name]=Array.from(d)};
const snapU=p=>p?Object.assign({},p.U):{};
const GL=new Proxy({},{get(t,k){if(typeof k!=='string')return undefined;if(/^[A-Z0-9_]+$/.test(k))return consts[k]||(consts[k]=cn++);
  if(k==='drawingBufferWidth')return W0;if(k==='drawingBufferHeight')return H0;if(k==='canvas')return els.gl;
  glCalls[k]=(glCalls[k]||0)+1;return GLimpl[k]||function(){return {}}},set(){return true}});

const ctx2d=()=>new Proxy({},{get(t,k){if(k==='measureText')return s=>({width:String(s).length*7,actualBoundingBoxAscent:8,actualBoundingBoxDescent:2});
  if(k==='createImageData')return(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)});if(k==='getImageData')return(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)});
  if(k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern')return()=>({addColorStop(){}});if(k==='canvas')return {width:W0,height:H0};
  if(k in t)return t[k];return function(){}},set(t,k,v){t[k]=v;return true}});
// DOM
const listeners={doc:{},win:{}};const els={};let viewW=W0,viewH=H0;
function fakeFo(attrs,i){const e=mkEl('fo'+i);e.dataset.a=attrs.a;e.dataset.k=attrs.k;e.dataset.why=attrs.why;e._dis=attrs.dis;e._rect={left:100,top:40+i*30,width:200,height:26,right:300,bottom:66+i*30};
  e.getAttribute=n=>n==='aria-disabled'?(attrs.dis?'true':null):null;return e}
function mkEl(id){const e={id,tagName:'DIV',style:new Proxy({},{get(t,k){if(k==='setProperty')return(a,b)=>{t[a]=b};if(k==='removeProperty')return a=>{delete t[a]};return t[k]===undefined?'':t[k]},set(t,k,v){t[k]=v;return true}}),dataset:{},_h:'',_l:{},children:[],
  classList:{_s:new Set(),add(...c){c.forEach(x=>this._s.add(x))},remove(...c){c.forEach(x=>this._s.delete(x))},toggle(c,f){const on=f===undefined?!this._s.has(c):f;on?this._s.add(c):this._s.delete(c);return on},contains(c){return this._s.has(c)}},
  get innerHTML(){return this._h},set innerHTML(v){this._h=String(v);this._fo=null},get textContent(){return this._t!==undefined?this._t:this._h.replace(/<[^>]*>/g,'')},set textContent(v){this._t=String(v);this._h=esc(String(v))},
  addEventListener(t,f){(this._l[t]=this._l[t]||[]).push(f)},removeEventListener(){},dispatch(t,ev){(this._l[t]||[]).forEach(f=>f(ev))},
  querySelectorAll(sel){if(sel.includes('.fo')){return this.foList()}return[]},querySelector(sel){if(sel.includes('.fo')){return this.foList()[0]||null}return mkEl('q')},
  foList(){if(this._fo)return this._fo;const out=[];const re=/<(button|div|span|a)\b([^>]*\bclass="[^"]*\bfo\b[^"]*"[^>]*)>/g;let m,i=0;
    while(m=re.exec(this._h)){const at=m[2];const g=n=>{const r=at.match(new RegExp('data-'+n+'="([^"]*)"'));return r?r[1]:undefined};out.push(fakeFo({a:g('a'),k:g('k'),why:g('why'),dis:/aria-disabled="true"/.test(at)},i++))}this._fo=out;return out},
  getBoundingClientRect(){return this._rect||{left:0,top:0,width:viewW,height:viewH,right:viewW,bottom:viewH}},offsetParent:{},focus(){},blur(){},scrollIntoView(){},scrollBy(){},scrollTo(){},
  appendChild(c){this.children.push(c);c._parent=this;return c},get firstChild(){return this.children[0]||null},get lastChild(){return this.children[this.children.length-1]||null},get childElementCount(){return this.children.length},removeChild(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1)},remove(){if(this._parent)this._parent.removeChild(this)},insertAdjacentHTML(p,h){this._h+=h},closest(){return null},contains(){return false},
  setAttribute(k,v){this['_a_'+k]=v},getAttribute(k){return this['_a_'+k]===undefined?null:this['_a_'+k]},removeAttribute(){},
  getContext(type){if(type==='webgl2')return GL;return ctx2d()},width:W0,height:H0,clientWidth:W0,clientHeight:H0,offsetWidth:W0,offsetHeight:H0,scrollTop:0,scrollHeight:0,
  requestPointerLock(){return Promise.resolve()},setPointerCapture(){},releasePointerCapture(){},animate(){return{finished:Promise.resolve(),cancel(){}}}};return e}
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const document={getElementById(id){if(id==='game-lines')return{textContent:JSON.stringify(lines)};if(id==='game-translations')return null;return els[id]||(els[id]=mkEl(id))},
  createElement(t){const e=mkEl('new-'+t);e.tagName=t.toUpperCase();return e},body:mkEl('body'),documentElement:mkEl('html'),addEventListener(t,f){(listeners.doc[t]=listeners.doc[t]||[]).push(f)},
  removeEventListener(){},pointerLockElement:null,exitPointerLock(){},hidden:false,visibilityState:'visible',activeElement:null};
let pad=null;const store={};
const raf=[];
const win={document,navigator:{languages:['en-US'],language:'en-US',getGamepads:()=>pad?[pad]:[],maxTouchPoints:0,keyboard:undefined,userAgent:'harness'},location:{search:LANGQ,href:'file:///x'+LANGQ,hash:''},
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i],get length(){return Object.keys(store).length}},
  performance:{now:()=>T},requestAnimationFrame:f=>{raf.push(f);return raf.length},cancelAnimationFrame(){},setTimeout:(f,ms)=>{timers.push([T+(ms||0),f]);return timers.length},clearTimeout(){},setInterval:()=>0,clearInterval(){},
  console:{log(){},warn:(...a)=>errors.push('warn: '+a.join(' ')),error:(...a)=>errors.push('error: '+a.join(' ')),info(){}},Intl,URLSearchParams,Math,JSON,Date,Promise,Symbol,Map,Set,WeakMap,Array,Object,String,Number,Boolean,RegExp,Error,
  Float32Array,Float64Array,Uint8Array,Uint8ClampedArray,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array,ArrayBuffer,DataView,isNaN,isFinite,parseInt,parseFloat,
  WebGLTexture,WebGLFramebuffer,WebGLRenderbuffer,AudioContext:function(){return U},innerWidth:W0,innerHeight:H0,devicePixelRatio:1,
  matchMedia:q=>({matches:false,addEventListener(){},addListener(){}}),getComputedStyle:()=>new Proxy({},{get:()=>''}),addEventListener(t,f){(listeners.win[t]=listeners.win[t]||[]).push(f)},removeEventListener(){},
  screen:{orientation:{type:'landscape-primary',addEventListener(){}}},visualViewport:null,CustomEvent:function(t,o){this.type=t;this.detail=o&&o.detail},structuredClone:x=>JSON.parse(JSON.stringify(x)),queueMicrotask:f=>Promise.resolve().then(f)};
win.window=win;win.self=win;win.globalThis=win;
let T=1000;const timers=[];
const ctx=vm.createContext(win);
const hook=`
self.__T={get PR(){return PR},get ATM(){return ATM},SUND,terrH,get CAM(){return CAM},get SET(){return SET},render,update,updCam,set state(v){state=v},get state(){return state},get G(){return G},get HL(){return HL},set HL(v){HL=v},get CAR(){return CAR},UI,openScreen,closeAll,renderUI,beginCareer,TAB,SCR,press,setDev,
 hubTabs,openHub,addVehicle,activeVeh,spawnVehicle,genOffers,accept,addDecision,decide,EVR,rollEvent,runEvent,startRaid,outpostAttack,payday,updCareer,gainItem,rollItem,makeItem,
 VEH,VEH_ORDER,IB,LEG,startBuild,BLD_ORDER,hire,genCands,genMerc,deploySquad,boom,fireRocket,fireFlares,switchVehicle,respawn,showTouch,refreshTouch,setLang,toTitle,saveCareer,loadCareer,
 worldTurn,dropLoot,claimSite,complete,fail,abandon,interact,airDrop,drawHUD,setupTouch,crash,newWorld,squad,buyPerk,addXP,money,SITES,FACS,rep,addRep,itemName,statLines,PERK_ORDER,dailyIncome};`;
const src="{'use strict';\nconst $=id=>document.getElementById(id);\n"+game+"\n"+hook+"\n}";
function runRaf(n,dt=16.7){for(let i=0;i<n;i++){T+=dt;const fs=raf.splice(0);for(const f of fs){try{f(T)}catch(e){errors.push('raf: '+(e.stack||e).toString().split('\n').slice(0,4).join(' | '))}}
  const due=timers.filter(t=>t[0]<=T);for(const d of due){timers.splice(timers.indexOf(d),1);try{d[1]()}catch(e){errors.push('timer: '+e.stack)}}}}
const key=(code,down=true,ex={})=>{const ev={code,key:code.replace(/^Key/,'').toLowerCase(),repeat:false,preventDefault(){},stopPropagation(){},target:document.body,...ex};
  (listeners.doc[down?'keydown':'keyup']||[]).concat(listeners.win[down?'keydown':'keyup']||[]).forEach(f=>{try{f(ev)}catch(e){errors.push('key '+code+': '+e.stack.split('\n').slice(0,3).join(' | '))}})};
const tap=(code,frames=3)=>{key(code,true);runRaf(frames);key(code,false);runRaf(2)};
try{vm.runInContext(src,ctx,{filename:'game.js'})}catch(e){errors.push('boot: '+e.stack.split('\n').slice(0,5).join(' | '))}
