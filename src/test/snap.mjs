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
// ---- software renderer for the store covers: draws the game's own recorded draw calls (terrain, water, every mesh), shades with the game's sun and sky
const TT=win.__T;if(!TT){console.log('BOOT FAIL',errors.join('\n'));process.exit(1)}
runRaf(20);
const OUTW=+(process.env.OW||1920),OUTH=+(process.env.OH||1440),SS=+(process.env.SSA||2),RW=OUTW*SS,RH=OUTH*SS;
const fl=b=>new Float32Array(b.data);
function attrReader(a){const f=new Float32Array(a.buf.data);const st=(a.stride||a.size*4)/4,o=a.off/4;return i=>{const k=i*st+o;return a.size===2?[f[k],f[k+1]]:a.size===3?[f[k],f[k+1],f[k+2]]:[f[k],f[k+1],f[k+2],f[k+3]]}}
const mulM=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
const mulN=(M,n)=>[M[0]*n[0]+M[4]*n[1]+M[8]*n[2],M[1]*n[0]+M[5]*n[1]+M[9]*n[2],M[2]*n[0]+M[6]*n[1]+M[10]*n[2]];
const clipOf=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14],M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15]];
// triangles out of the recorded draws: each vertex {w:world pos, n:normal, c:albedo, e:emissive, k:kind}
function* tris(draws){const PR=TT.PR;
  for(const d of draws){const p=d.prog;if(!p||!d.vao)continue;
    const kind=p===PR.obj.p?'obj':p===PR.inst.p?'inst':p===PR.ter.p?'ter':p===PR.wat.p?'wat':null;if(!kind)continue;
    if(kind==='wat'){const b=d.U.uBox,y=d.U.uY?d.U.uY[0]:0;if(!b)continue;const q=(u,v)=>({w:[b[0]+u*b[2],y,b[1]+v*b[3]],n:[0,1,0],c:[0,0,0],e:0,k:2});
      yield[q(0,0),q(1,0),q(1,1)];yield[q(0,0),q(1,1),q(0,1)];continue}
    const A=d.vao.attr;if(!A[0]||!A[0].buf||!A[0].buf.data)continue;const P=attrReader(A[0]),Nn=A[1]&&A[1].buf?attrReader(A[1]):null,C=A[2]&&A[2].buf&&kind!=='ter'?attrReader(A[2]):null,Mt=A[3]&&A[3].buf?attrReader(A[3]):null;
    let idx=null;if(d.kind==='el'){if(!d.vao.el||!d.vao.el.data)continue;idx=new Uint16Array(d.vao.el.data,d.off||0,d.count)}
    const n=d.kind==='el'?d.count:d.count;const at=i=>idx?idx[i]:d.first+i;
    if(kind==='ter'){const sink=d.U.uSink?d.U.uSink[0]:0;const AA=A[2]&&A[2].buf?attrReader(A[2]):null;
      for(let i=0;i+2<n;i+=3){const t=[];for(let j=0;j<3;j++){const v=at(i+j);const w=P(v);t.push({w:[w[0],w[1]-sink,w[2]],n:Nn(v),c:null,e:0,k:1,ao:AA?AA(v):[1,1]})}yield t}continue}
    const tint=kind==='obj'?(d.U.uTint||[1,1,1]):[1,1,1],emis=d.U.uEmis||[0,0,0],M=d.U.uM;
    if(kind==='obj'){if(!M)continue;for(let i=0;i+2<n;i+=3){const t=[];for(let j=0;j<3;j++){const v=at(i+j),c=C?C(v):[.5,.5,.5],m=Mt?Mt(v):[0,.5,0,0];
        t.push({w:mulM(M,P(v)),n:Nn?mulN(M,Nn(v)):[0,1,0],c:[c[0]*tint[0],c[1]*tint[1],c[2]*tint[2]],e:[emis[0]+c[0]*tint[0]*m[2],emis[1]+c[1]*tint[1]*m[2],emis[2]+c[2]*tint[2]*m[2]],k:3})}yield t}continue}
    // instanced: trees, rocks, props
    const I=A[4]&&A[4].buf?attrReader(A[4]):null,J=A[5]&&A[5].buf?attrReader(A[5]):null;if(!I||!J)continue;const sink=d.U.uSink?d.U.uSink[0]:0;
    for(let k=0;k<d.inst;k++){const ai=I(k),aj=J(k),cc=Math.cos(aj[0]),ss=Math.sin(aj[0]),va=aj[1];
      for(let i=0;i+2<n;i+=3){const t=[];for(let j=0;j<3;j++){const v=at(i+j),p0=P(v),p=[p0[0]*ai[3],p0[1]*ai[3]*aj[2],p0[2]*ai[3]],nn=Nn?Nn(v):[0,1,0],c=C?C(v):[.4,.5,.3];
        t.push({w:[cc*p[0]+ss*p[2]+ai[0],p[1]+ai[1]-sink,-ss*p[0]+cc*p[2]+ai[2]],n:[cc*nn[0]+ss*nn[2],nn[1],-ss*nn[0]+cc*nn[2]],c:[c[0]*(.8+.4*va),c[1]*(.85+.3*va),c[2]*(.9+.2*(1-va))],e:0,k:4})}yield t}}}}
// rasterizer into a buffer of depth plus per pixel attributes
function raster(VP,W,H,draws,full){const Z=new Float32Array(W*H).fill(Infinity);const G=full?{P:new Float32Array(W*H*3),N:new Float32Array(W*H*3),C:new Float32Array(W*H*3),E:new Float32Array(W*H*3),K:new Uint8Array(W*H),A:new Float32Array(W*H)}:null;
  let ntri=0;
  for(const t of tris(draws)){ntri++;let poly=t.map(v=>({v,c:clipOf(VP,v.w)}));
    // clip against the near plane (w>near) and drop triangles fully outside a side
    const out=s=>poly.every(q=>s(q.c));if(out(c=>c[0]>c[3])||out(c=>c[0]<-c[3])||out(c=>c[1]>c[3])||out(c=>c[1]<-c[3])||out(c=>c[2]>c[3]))continue;
    const NEAR=.05;if(poly.some(q=>q.c[3]<NEAR)){const o=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];const ia=a.c[3]>=NEAR,ib=b.c[3]>=NEAR;if(ia)o.push(a);
        if(ia!==ib){const s=(NEAR-a.c[3])/(b.c[3]-a.c[3]);const L=(x,y)=>x.map((xx,ii)=>xx+(y[ii]-xx)*s);const lv=(x,y)=>Array.isArray(x)?L(x,y):x;
          o.push({c:L(a.c,b.c),v:{w:L(a.v.w,b.v.w),n:L(a.v.n,b.v.n),c:a.v.c?L(a.v.c,b.v.c):null,e:Array.isArray(a.v.e)?L(a.v.e,b.v.e):0,k:a.v.k,ao:a.v.ao?L(a.v.ao,b.v.ao):null}})}}poly=o;if(poly.length<3)continue}
    const sc=poly.map(q=>{const iw=1/q.c[3];return{x:(q.c[0]*iw*.5+.5)*W,y:(1-(q.c[1]*iw*.5+.5))*H,z:q.c[2]*iw,iw,v:q.v}});
    for(let f=1;f+1<sc.length;f++)triFill(sc[0],sc[f],sc[f+1],W,H,Z,G)}
  return{Z,G,ntri}}
function triFill(a,b,c,W,H,Z,G){const area=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);if(Math.abs(area)<1e-9)return;
  const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,c.x))),y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,c.y)));
  if(x0>x1||y0>y1)return;const ia=1/area;
  for(let y=y0;y<=y1;y++){const py=y+.5;for(let x=x0;x<=x1;x++){const px=x+.5;
    let w0=((b.x-px)*(c.y-py)-(b.y-py)*(c.x-px))*ia,w1=((c.x-px)*(a.y-py)-(c.y-py)*(a.x-px))*ia,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;
    const z=w0*a.z+w1*b.z+w2*c.z;const i=y*W+x;if(z>=Z[i]||z<-1)continue;Z[i]=z;if(!G)continue;
    const q0=w0*a.iw,q1=w1*b.iw,q2=w2*c.iw,qs=1/(q0+q1+q2),u0=q0*qs,u1=q1*qs,u2=q2*qs;const I3=i*3;
    for(let k=0;k<3;k++){G.P[I3+k]=a.v.w[k]*u0+b.v.w[k]*u1+c.v.w[k]*u2;G.N[I3+k]=a.v.n[k]*u0+b.v.n[k]*u1+c.v.n[k]*u2;
      G.C[I3+k]=a.v.c?a.v.c[k]*u0+b.v.c[k]*u1+c.v.c[k]*u2:0;G.E[I3+k]=Array.isArray(a.v.e)?a.v.e[k]*u0+b.v.e[k]*u1+c.v.e[k]*u2:0}
    G.K[i]=a.v.k;G.A[i]=a.v.ao?(a.v.ao[0]*u0+b.v.ao[0]*u1+c.v.ao[0]*u2):1}}}
// value noise for the ground's colour
const hsh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return(hsh(xi,yi)*(1-u)+hsh(xi+1,yi)*u)*(1-v)+(hsh(xi,yi+1)*(1-u)+hsh(xi+1,yi+1)*u)*v};
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),sst=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const mat4=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
function lookAt(e,t,up){const z=norm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function ortho(r,n,f){return new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function shoot(name,draws,opts={}){const t0=Date.now();
  const cd=draws.find(d=>d.prog===TT.PR.ter.p&&d.U.uVP)||draws.find(d=>d.U&&d.U.uVP);const VP=cd.U.uVP,cam=(cd.U.uCam||TT.CAM.eye);
  const water=(draws.find(d=>d.prog===TT.PR.ter.p&&d.U.uWater)||{U:{uWater:[0]}}).U.uWater[0];
  const ATM=TT.ATM,SUN=norm(Array.from(TT.SUND));
  // sun shadow map around the point the camera looks at
  const foc=TT.CAM.tgt,SR=opts.shadowR||420,SMN=4096;const sv=mat4(ortho(SR,1,3000),lookAt([foc[0]+SUN[0]*1500,foc[1]+SUN[1]*1500,foc[2]+SUN[2]*1500],foc,[0,1,0]));
  const SM=raster(sv,SMN,SMN,draws.filter(d=>d.prog!==TT.PR.wat.p),false).Z;
  const R=raster(VP,RW,RH,draws,true);console.log(name,'triangles',R.ntri,'raster s',(Date.now()-t0)/1000);
  const img=new Float32Array(RW*RH*3);const{Z,G}=R;
  const sky=dir=>{const up=Math.max(0,dir[1]);let c=mix(ATM.hor,ATM.zen,Math.pow(up,.45));const sd=Math.max(0,dot(dir,SUN));c=c.map((x,i)=>x+ATM.sunCol[i]*(Math.pow(sd,900)*40+Math.pow(sd,12)*.06));if(dir[1]<0)c=mix(ATM.hor,ATM.gnd.map(x=>x*2.5),Math.min(1,-dir[1]*4));return c};
  const iVP=invert(VP);
  const shadow=(P,N)=>{const q=clipOf(sv,[P[0]+N[0]*.25,P[1]+N[1]*.25,P[2]+N[2]*.25]);const x=Math.floor((q[0]*.5+.5)*SMN),y=Math.floor((1-(q[1]*.5+.5))*SMN);if(x<0||y<0||x>=SMN||y>=SMN)return 1;
    let lit=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=Math.min(SMN-1,Math.max(0,x+dx)),yy=Math.min(SMN-1,Math.max(0,y+dy));lit+=q[2]<=SM[yy*SMN+xx]+.0008?1:0}return lit/9};
  const fogC=ATM.hor;
  for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const i=y*RW+x,I3=i*3;
    const nx=(x+.5)/RW*2-1,ny=1-(y+.5)/RH*2;const far=mulP(iVP,[nx,ny,1]),near=mulP(iVP,[nx,ny,-1]);const dir=norm([far[0]-near[0],far[1]-near[1],far[2]-near[2]]);
    let c;if(Z[i]===Infinity){c=sky(dir)}else{
      const P=[G.P[I3],G.P[I3+1],G.P[I3+2]];let N=norm([G.N[I3],G.N[I3+1],G.N[I3+2]]);const k=G.K[i];const V=norm([cam[0]-P[0],cam[1]-P[1],cam[2]-P[2]]);if(dot(N,V)<0&&k!==1)N=N.map(v=>-v);
      let alb,rough=.8,spec=.04;
      if(k===1){const p=[P[0],P[2]];const n1=vn(p[0]*.0031*8,p[1]*.0031*8),n2=vn(p[0]*.021*4,p[1]*.021*4),n3=vn(p[0]*.13,p[1]*.13),n4=vn(p[0]*.71,p[1]*.71);const sl=1-N[1];
        const rk=sst(.3,.46,sl+(n3-.5)*.18);let grass=mix([.05,.075,.025],[.12,.13,.045],n2);grass=mix(grass,[.19,.16,.085],sst(.55,.8,n1)*.8);
        const rock=mix([.15,.14,.13],[.3,.28,.25],n3).map(v=>v*(.8+.4*n4));const sand=mix([.33,.29,.22],[.2,.18,.15],n3);
        alb=mix(grass,[.15,.115,.08],sst(.16,.3,sl)*.65);alb=mix(alb,rock,rk);const sd=1-sst(water+.5,water+2+n3*1.6,P[1]);alb=mix(alb,sand,sd);
        const sn=sst(175,205,P[1]+n1*70)*(1-sst(.42,.62,sl));alb=mix(alb,[.82,.85,.9],sn);alb=alb.map(v=>v*(.82+.36*n4));if(water-P[1]>0)alb=mix(alb,[.1,.09,.065],.6)}
      else if(k===2){// water: sky reflection and a deep colour
        const R=[dir[0],-dir[1],dir[2]];const fr=.02+.98*Math.pow(1-Math.max(0,dot(V,[0,1,0])),5);const w1=vn(P[0]*.05,P[2]*.05);
        c=mix([.012,.03,.028],sky(R),Math.min(1,fr*(.85+.3*w1)));const h=norm([SUN[0]+V[0],SUN[1]+V[1],SUN[2]+V[2]]);c=c.map((x,j)=>x+ATM.sunCol[j]*Math.pow(Math.max(0,h[1]),600)*8*shadow(P,[0,1,0]))}
      else{alb=[G.C[I3],G.C[I3+1],G.C[I3+2]];if(k===4)rough=.9}
      if(k!==2){const sh=shadow(P,N),nl=Math.max(0,dot(N,SUN));const amb=mix(ATM.gnd,mix(ATM.hor,ATM.zen,.35),N[1]*.5+.5).map(v=>v*Math.PI*.9);const ao=k===1?Math.min(1,G.A[i]):1;
        const h=norm([SUN[0]+V[0],SUN[1]+V[1],SUN[2]+V[2]]);const sp=spec*Math.pow(Math.max(0,dot(N,h)),(1-rough)*60+4)*nl*sh;
        c=alb.map((a,j)=>a*(ATM.sunCol[j]*nl*sh+amb[j]*ao*1.4)/Math.PI*Math.PI*.32+ATM.sunCol[j]*sp*.15);c=c.map((v,j)=>v+G.E[I3+j]*.35)}
      const dist=Math.hypot(P[0]-cam[0],P[1]-cam[1],P[2]-cam[2]);const fa=1-Math.exp(-dist/(opts.fog||5200));c=mix(c,fogC,fa*.85)}
    img[I3]=c[0];img[I3+1]=c[1];img[I3+2]=c[2]}
  // exposure from the middle of the picture, then a filmic curve, then 2x2 down to 1920x1440
  let s=0,n=0;for(let y=RH*.2|0;y<RH*.8;y+=7)for(let x=RW*.2|0;x<RW*.8;x+=7){const I3=(y*RW+x)*3;s+=Math.log(1e-4+.2126*img[I3]+.7152*img[I3+1]+.0722*img[I3+2]);n++}
  const avg=Math.exp(s/n),ex=(opts.key||.2)/avg;const aces=x=>{x*=ex;return Math.min(1,(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14))};
  const out=Buffer.alloc(OUTW*OUTH*3);for(let y=0;y<OUTH;y++)for(let x=0;x<OUTW;x++)for(let k=0;k<3;k++){let v=0;for(let dy=0;dy<SS;dy++)for(let dx=0;dx<SS;dx++)v+=aces(img[((y*SS+dy)*RW+x*SS+dx)*3+k]);v/=SS*SS;
    out[(y*OUTW+x)*3+k]=Math.round(255*Math.pow(Math.max(0,v),1/2.2))}
  fs.writeFileSync('/tmp/'+name+'.ppm',Buffer.concat([Buffer.from(`P6 ${OUTW} ${OUTH} 255\n`),out]));console.log(name,'done s',(Date.now()-t0)/1000,'avg',avg.toFixed(4))}
function mulP(M,p){const c=clipOf(M,p);return[c[0]/c[3],c[1]/c[3],c[2]/c[3]]}
function invert(m){const inv=new Float64Array(16);
  inv[0]=m[5]*m[10]*m[15]-m[5]*m[11]*m[14]-m[9]*m[6]*m[15]+m[9]*m[7]*m[14]+m[13]*m[6]*m[11]-m[13]*m[7]*m[10];inv[4]=-m[4]*m[10]*m[15]+m[4]*m[11]*m[14]+m[8]*m[6]*m[15]-m[8]*m[7]*m[14]-m[12]*m[6]*m[11]+m[12]*m[7]*m[10];
  inv[8]=m[4]*m[9]*m[15]-m[4]*m[11]*m[13]-m[8]*m[5]*m[15]+m[8]*m[7]*m[13]+m[12]*m[5]*m[11]-m[12]*m[7]*m[9];inv[12]=-m[4]*m[9]*m[14]+m[4]*m[10]*m[13]+m[8]*m[5]*m[14]-m[8]*m[6]*m[13]-m[12]*m[5]*m[10]+m[12]*m[6]*m[9];
  inv[1]=-m[1]*m[10]*m[15]+m[1]*m[11]*m[14]+m[9]*m[2]*m[15]-m[9]*m[3]*m[14]-m[13]*m[2]*m[11]+m[13]*m[3]*m[10];inv[5]=m[0]*m[10]*m[15]-m[0]*m[11]*m[14]-m[8]*m[2]*m[15]+m[8]*m[3]*m[14]+m[12]*m[2]*m[11]-m[12]*m[3]*m[10];
  inv[9]=-m[0]*m[9]*m[15]+m[0]*m[11]*m[13]+m[8]*m[1]*m[15]-m[8]*m[3]*m[13]-m[12]*m[1]*m[11]+m[12]*m[3]*m[9];inv[13]=m[0]*m[9]*m[14]-m[0]*m[10]*m[13]-m[8]*m[1]*m[14]+m[8]*m[2]*m[13]+m[12]*m[1]*m[10]-m[12]*m[2]*m[9];
  inv[2]=m[1]*m[6]*m[15]-m[1]*m[7]*m[14]-m[5]*m[2]*m[15]+m[5]*m[3]*m[14]+m[13]*m[2]*m[7]-m[13]*m[3]*m[6];inv[6]=-m[0]*m[6]*m[15]+m[0]*m[7]*m[14]+m[4]*m[2]*m[15]-m[4]*m[3]*m[14]-m[12]*m[2]*m[7]+m[12]*m[3]*m[6];
  inv[10]=m[0]*m[5]*m[15]-m[0]*m[7]*m[13]-m[4]*m[1]*m[15]+m[4]*m[3]*m[13]+m[12]*m[1]*m[7]-m[12]*m[3]*m[5];inv[14]=-m[0]*m[5]*m[14]+m[0]*m[6]*m[13]+m[4]*m[1]*m[14]-m[4]*m[2]*m[13]-m[12]*m[1]*m[6]+m[12]*m[2]*m[5];
  inv[3]=-m[1]*m[6]*m[11]+m[1]*m[7]*m[10]+m[5]*m[2]*m[11]-m[5]*m[3]*m[10]-m[9]*m[2]*m[7]+m[9]*m[3]*m[6];inv[7]=m[0]*m[6]*m[11]-m[0]*m[7]*m[10]-m[4]*m[2]*m[11]+m[4]*m[3]*m[10]+m[8]*m[2]*m[7]-m[8]*m[3]*m[6];
  inv[11]=-m[0]*m[5]*m[11]+m[0]*m[7]*m[9]+m[4]*m[1]*m[11]-m[4]*m[3]*m[9]-m[8]*m[1]*m[7]+m[8]*m[3]*m[5];inv[15]=m[0]*m[5]*m[10]-m[0]*m[6]*m[9]-m[4]*m[1]*m[10]+m[4]*m[2]*m[9]+m[8]*m[1]*m[6]-m[8]*m[2]*m[5];
  let det=m[0]*inv[0]+m[1]*inv[4]+m[2]*inv[8]+m[3]*inv[12];det=1/det;for(let i=0;i<16;i++)inv[i]*=det;return inv}
function grab(){DRAWS.length=0;CAPTURE=true;runRaf(1);CAPTURE=false;return DRAWS.splice(0)}
const which=process.argv[2]||'all';
// cover 0: the title view over Camp Larkspur
if(which==='all'||which==='0'){runRaf(90);shoot('cover0',grab(),{})}
function setT(t){T=t}
if(which==='t'){for(const a of (process.env.ANG?[+process.env.ANG]:[0,1.2,2.4,3.6,4.8])){T=a/0.035*1000;runRaf(1);T=a/0.035*1000;shoot('t'+a,grab(),{})}}
function startCareer(){const ui=els.ui;const f=k=>ui.foList().find(e=>(e.dataset.k||'').startsWith(k));let b=f('new');if(b){TT.press(b);runRaf(3)}b=f('begin');if(b){TT.press(b);runRaf(10)}if(TT.state!=='play')throw new Error('no career');TT.closeAll();runRaf(2)}
function placeHeli(x,z,agl,ry,speed,off){const h=TT.HL;h.x=x;h.z=z;h.y=TT.terrH(x,z)+agl;h.ax=[Math.cos(ry),0,-Math.sin(ry)];h.ay=[0,1,0];h.az=[Math.sin(ry),0,Math.cos(ry)];
  h.vx=-h.az[0]*speed;h.vz=-h.az[2]*speed;TT.CAM.yaw=Math.atan2(-h.az[0],h.az[2])+(off||0);h.vy=0;h.onGround=false;h.eng=true;h.rpm=1;h.col=.55;h.landT=0}
if(which==='fly'){startCareer();const C=JSON.parse(process.argv[3]||'[[300,600,60,0.8,30]]');let i=0;for(const c of C){placeHeli(...c);for(let k=0;k<50;k++){placeHeli(...c);runRaf(1)}shoot('f'+(i++),grab(),{})}}
