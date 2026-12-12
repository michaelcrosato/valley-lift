// ---------------------------------------------------------------- input: pad first, keyboard and mouse as equals, touch as an add-on
// Each device feeds the same actions. The last device used decides the prompts on screen (glyphs, keys or touch labels).
const K={},IN={col:0,cx:0,cy:0,pd:0,thr:0,st:0,kcx:0,kcy:0,mx:0,my:0,gun:false,ay:0,ap:.05,fire:false},PADST={prev:[],held:{},rep:{}};
let touchMode=false,locked=false;
const activePad=()=>{const ps=navigator.getGamepads?navigator.getGamepads():[];let best=null;for(const p of ps)if(p&&p.connected&&(!best||p.timestamp>best.timestamp))best=p;return best};
const playing=()=>state==='play'&&HL;
function doAction(a){if(!playing()){return}const h=HL;
  switch(a){
    case'interact':if(!h.alive)return;interact();break;
    case'fire2':if(h.alive)fireRocket(h);break;
    case'flares':if(h.alive)fireFlares(h);break;
    case'squad':if(h.alive)deploySquad();break;
    case'camera':SET.cam=(SET.cam+1)%3;saveSet();break;
    case'map':openHub();break;
    case'pause':openScreen('pause');break;
    case'assist':SET.assist=!SET.assist;saveSet();G.prompt={k:SET.assist?'ui.assist_on':'ui.assist_off',age:0};break;
    case'recover':if(!h.alive||stranded())respawn(recoverCost());break;
    case'engine':if(h.alive){h.eng=!h.eng&&h.engHP>0&&h.fuel>0;G.prompt={k:h.eng?'ui.engine_on':'ui.engine_off',age:0}}break}}
// ---------------------------------------------------------------- keyboard: WASD and the usual PC keys; menus take arrows, Enter, Esc, Q and E
const KEYMAP={KeyE:'interact',KeyX:'flares',KeyG:'squad',KeyC:'camera',KeyM:'map',Tab:'map',Escape:'pause',KeyH:'assist',KeyR:'recover',KeyF:'fire2',KeyI:'engine'};
addEventListener('keydown',e=>{const c=e.code;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(c))e.preventDefault();
  setDev('kbm');auInit();if(e.repeat&&!menuOpen()&&!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c))return;K[c]=true;
  if(menuOpen()){if(c==='ArrowUp'||c==='KeyW'&&!isTyping())navDir(0,-1);else if(c==='ArrowDown'||c==='KeyS'&&!isTyping())navDir(0,1);else if(c==='ArrowLeft'||c==='KeyA'&&!isTyping())navDir(-1,0);else if(c==='ArrowRight'||c==='KeyD'&&!isTyping())navDir(1,0);
    else if(c==='Enter'||c==='Space'){if(!e.repeat)press(UI.foc)}else if(c==='Escape'||c==='Backspace'){if(!e.repeat){if(top().id==='pause')closeScreen();else back()}}
    else if(top().id==='hub'&&(c==='KeyQ'||c==='KeyE')&&!e.repeat)tabStep(c==='KeyQ'?-1:1);else if(top().id==='hub'&&(c==='Tab'||c==='KeyM')&&!e.repeat)closeScreen();return}
  if(state!=='play')return;const a=KEYMAP[c];if(a)doAction(a);if(c==='KeyV')setMute(!SET.muted)});
const isTyping=()=>false;
addEventListener('keyup',e=>{K[e.code]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false;IN.gun=false;if(state==='play'&&HL&&HL.alive)openScreen('pause')});
// mouse: click to capture the pointer; then it works the cyclic (heli and plane) or the turret (ground vehicles)
glc.addEventListener('mousedown',e=>{auInit();setDev('kbm');if(state!=='play'||touchMode&&LASTDEV==='touch')return;
  if(!locked&&glc.requestPointerLock){try{const p=glc.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(err){}return}
  if(e.button===0)IN.gun=true;else if(e.button===2)doAction('fire2')});
addEventListener('mouseup',e=>{if(e.button===0)IN.gun=false});
glc.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===glc;if(!locked){IN.mx=IN.my=0;IN.gun=false}});
addEventListener('mousemove',e=>{if(e.movementX||e.movementY)setDev('kbm');if(!locked||state!=='play'||!HL)return;const s=.0042*SET.sens;
  if(HL.kind==='car'){IN.ay+=e.movementX*.0026*SET.sens;IN.ap=clamp(IN.ap-e.movementY*.0022*SET.sens*(SET.invert?-1:1),-.15,.7)}
  else{IN.mx=clamp(IN.mx+e.movementX*s,-1,1);IN.my=clamp(IN.my+e.movementY*s*(SET.invert?-1:1),-1,1)}});
addEventListener('wheel',e=>{if(state==='play'&&locked&&HL&&HL.kind==='heli'){HL.col=clamp(HL.col-Math.sign(e.deltaY)*.03,0,1);e.preventDefault()}},{passive:false});
// ---------------------------------------------------------------- gamepad, standard mapping. Button 16 (the system button) is never used
const PB={cross:0,circle:1,square:2,triangle:3,l1:4,r1:5,l2:6,r2:7,create:8,options:9,l3:10,r3:11,up:12,down:13,left:14,right:15,pad:17};
function readPad(dt){const p=activePad();if(!p)return null;const B=i=>p.buttons[i]?p.buttons[i].value||(p.buttons[i].pressed?1:0):0,P=i=>!!(p.buttons[i]&&p.buttons[i].pressed);
  const dz=v=>Math.abs(v)<.14?0:(v-Math.sign(v)*.14)/.86;const r={lx:dz(p.axes[0]||0),ly:dz(p.axes[1]||0),rx:dz(p.axes[2]||0),ry:dz(p.axes[3]||0),l2:B(6),r2:B(7),btn:P};
  const now=[];for(let i=0;i<p.buttons.length;i++)now[i]=i!==16&&P(i);if(now[8]&&now[9])now[8]=now[9]=false;const edge=i=>now[i]&&!PADST.prev[i];
  const any=now.some((x,i)=>x&&i!==16)||Math.abs(r.lx)+Math.abs(r.ly)+Math.abs(r.rx)+Math.abs(r.ry)>.3||r.l2>.2||r.r2>.2;if(any)setDev('pad');
  r.edge=edge;
  if(menuOpen()){// menus: d-pad or left stick moves, with repeat while held
    const dir=[now[12]||r.ly<-.5?1:0,now[13]||r.ly>.5?1:0,now[14]||r.lx<-.5?1:0,now[15]||r.lx>.5?1:0];const names=['u','d','l','r'],vec=[[0,-1],[0,1],[-1,0],[1,0]];
    dir.forEach((on,i)=>{const n=names[i];if(on){if(!PADST.held[n]){PADST.held[n]=1;PADST.rep[n]=.4;navDir(...vec[i])}else{PADST.rep[n]-=dt;if(PADST.rep[n]<=0){PADST.rep[n]=.12;navDir(...vec[i])}}}else PADST.held[n]=0});
    if(Math.abs(r.ry)>.3){const sc=uiRoot.querySelector('.scroll');if(sc)sc.scrollTop+=r.ry*900*dt}
    if(edge(0))press(UI.foc);if(edge(1)){if(top().id==='pause')closeScreen();else back()}
    if(top()&&top().id==='hub'){if(edge(4))tabStep(-1);if(edge(5))tabStep(1);if(edge(17)||edge(8))closeScreen()}
    if(edge(9)){if(top().id==='pause')closeScreen();else if(top().id!=='title'&&top().id!=='create')closeAll()}}
  else if(state==='play'){if(edge(0))doAction(HL.alive?'interact':'recover');if(edge(1))doAction('flares');if(edge(2))doAction('squad');if(edge(3))doAction('camera');
    if(edge(4))doAction('fire2');if(edge(9))doAction('pause');if(edge(17)||edge(8))doAction('map');if(edge(12))doAction('assist');if(edge(13)&&stranded())doAction('recover')}
  PADST.prev=now;return r}
// ---------------------------------------------------------------- touch: drawn only while touch was the last input. It never changes how the other devices play
const TS={L:{id:null,x:0,y:0,ox:0,oy:0},S:{id:null,v:0,y0:0},A:{id:null,x0:0,y0:0},btn:{},autoT:0};
const tz=$('touch');
function setupTouch(){tz.innerHTML=`<div id="tL" class="tzone"></div><div id="tA" class="tzone"></div><div id="tS" class="slider"><i></i><b></b><span></span></div><div id="tbtn"></div><div id="ttop"></div>`;
  const L=$('tL'),S=$('tS'),Az=$('tA');
  L.addEventListener('pointerdown',e=>{if(TS.L.id!==null)return;TS.L.id=e.pointerId;TS.L.ox=e.clientX;TS.L.oy=e.clientY;TS.L.x=TS.L.y=0;try{L.setPointerCapture(e.pointerId)}catch(er){}e.preventDefault()});
  L.addEventListener('pointermove',e=>{if(e.pointerId!==TS.L.id)return;const R=Math.min(70,innerWidth*.12);TS.L.x=clamp((e.clientX-TS.L.ox)/R,-1,1);TS.L.y=clamp((e.clientY-TS.L.oy)/R,-1,1)});
  const endL=e=>{if(e.pointerId===TS.L.id){TS.L.id=null;TS.L.x=TS.L.y=0}};L.addEventListener('pointerup',endL);L.addEventListener('pointercancel',endL);
  // the slider: collective for the helicopter, throttle for the plane and the ground vehicles. It stays where you leave it
  const sv=e=>{const r=S.getBoundingClientRect();TS.S.v=clamp(1-(e.clientY-r.top)/r.height,0,1);if(HL){if(HL.kind==='heli')HL.col=TS.S.v;else if(HL.kind==='plane')HL.thr=TS.S.v}};
  S.addEventListener('pointerdown',e=>{TS.S.id=e.pointerId;try{S.setPointerCapture(e.pointerId)}catch(er){}sv(e);e.preventDefault()});S.addEventListener('pointermove',e=>{if(e.pointerId===TS.S.id)sv(e)});
  const endS=e=>{if(e.pointerId===TS.S.id)TS.S.id=null};S.addEventListener('pointerup',endS);S.addEventListener('pointercancel',endS);
  // the aim area: drag to turn the turret or the tail; with nothing held the assists do the work
  Az.addEventListener('pointerdown',e=>{if(TS.A.id!==null)return;TS.A.id=e.pointerId;TS.A.x0=e.clientX;TS.A.y0=e.clientY;try{Az.setPointerCapture(e.pointerId)}catch(er){}e.preventDefault()});
  Az.addEventListener('pointermove',e=>{if(e.pointerId!==TS.A.id||!HL)return;const dx=e.clientX-TS.A.x0,dy=e.clientY-TS.A.y0;TS.A.x0=e.clientX;TS.A.y0=e.clientY;
    if(HL.kind==='car'){IN.ay+=dx*.008;IN.ap=clamp(IN.ap-dy*.006,-.15,.7)}else TS.A.dx=(TS.A.dx||0)+dx});
  const endA=e=>{if(e.pointerId===TS.A.id){TS.A.id=null;TS.A.dx=0}};Az.addEventListener('pointerup',endA);Az.addEventListener('pointercancel',endA);
  refreshTouch()}
function tbtn(id,label,cls){return `<button class="tb ${cls||''}" data-b="${id}">${esc(label)}</button>`}
function refreshTouch(){const b=$('tbtn'),tp=$('ttop');if(!b||!HL)return;const k=HL.kind,S=HL.S;
  b.innerHTML=(S.gun?tbtn('fire',t('touch.fire'),'f big'):'')+(S.pod?tbtn('fire2',t(k==='car'?'touch.launcher':'touch.fire2'),'f'):'')+(S.flares?tbtn('flares',t(k==='car'?'touch.smoke':'touch.flares')):'')+tbtn('squad',t('touch.squad'));
  tp.innerHTML=tbtn('map',t('touch.map'))+tbtn('camera',t('touch.camera'))+tbtn('pause','II');
  $('tS').querySelector('span').textContent=t(k==='heli'?'touch.collective':'touch.throttle');$('tS').classList.toggle('hidden',k==='car');
  for(const el of tz.querySelectorAll('.tb')){const id=el.dataset.b;el.onpointerdown=e=>{e.preventDefault();e.stopPropagation();auInit();setDev('touch');TS.btn[id]=true;if(id!=='fire')doAction(id)};
    const up=()=>{TS.btn[id]=false};el.onpointerup=up;el.onpointercancel=up;el.onpointerleave=up}}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touchMode=true;setDev('touch');auInit()}},{capture:true,passive:true});
function showTouch(){const on=LASTDEV==='touch'&&state==='play'&&!menuOpen()&&HL&&HL.alive;tz.classList.toggle('hidden',!on);document.body.classList.toggle('touchplay',on);
  if(on&&!$('tL'))setupTouch();if(on)refreshTouch()}
// ---------------------------------------------------------------- combine every device into one set of controls for the vehicle you are in
function gatherInput(dt){const gp=readPad(dt),h=HL;const ky=(K.ArrowUp?1:0)-(K.ArrowDown?1:0),kx=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);
  const ramp=(v,tg)=>tg?clamp(v+Math.sign(tg-v)*Math.min(Math.abs(tg-v),dt*3.2),-1,1):v*Math.max(0,1-dt*7);
  IN.kcy=ramp(IN.kcy,ky);IN.kcx=ramp(IN.kcx,kx);const dm=Math.exp(-dt*2.2);IN.mx*=dm;IN.my*=dm;
  if(!playing()||menuOpen()){IN.col=IN.cx=IN.cy=IN.pd=IN.thr=IN.st=0;IN.fire=false;return IN}
  const k=h.kind,ws=(K.KeyW?1:0)-(K.KeyS?1:0),ad=(K.KeyD?1:0)-(K.KeyA?1:0);let col=0,cx=0,cy=0,pd=0,thr=0,st=0,fire=K.Space||IN.gun;
  if(k==='heli'){col=ws;pd=ad;cx=IN.kcx+IN.mx;cy=IN.kcy-IN.my}
  else if(k==='plane'){thr=ws;pd=ad;cx=IN.kcx+IN.mx;cy=IN.kcy-IN.my}
  else{thr=ws;st=ad;IN.ay+=(kx)*dt*1.6;IN.ap=clamp(IN.ap+ky*dt*.8,-.15,.7)}
  if(gp){const classic=SET.layout==='classic';fire=fire||gp.btn(5);
    if(k==='heli'){if(classic){col+=-gp.ly;pd+=gp.lx;cx+=gp.rx;cy+=-gp.ry*(SET.invert?-1:1)}else{col+=gp.r2-gp.l2;cx+=gp.lx;cy+=-gp.ly*(SET.invert?-1:1);pd+=gp.rx}}
    else if(k==='plane'){thr+=gp.r2-gp.l2;cx+=gp.lx;cy+=-gp.ly*(SET.invert?-1:1);pd+=gp.rx}
    else{thr+=gp.r2-gp.l2;st+=gp.lx;IN.ay+=gp.rx*dt*2.4*SET.sens;IN.ap=clamp(IN.ap-gp.ry*dt*1.2*SET.sens*(SET.invert?-1:1),-.15,.7)}}
  if(LASTDEV==='touch'&&TS.L){// touch: the left stick flies, the slider holds collective or throttle, the right side aims
    if(TS.L.id!==null){if(k==='car'){st+=TS.L.x;thr+=-TS.L.y}else{cx+=TS.L.x*.9;cy+=-TS.L.y*.9}}
    if(TS.A&&TS.A.dx){pd+=clamp(TS.A.dx/40,-1,1);TS.A.dx*=Math.max(0,1-dt*10)}
    if(k==='heli'&&SET.autoYaw&&TS.A.id===null){const sp=Math.hypot(h.vx,h.vz);if(sp>8){const want=Math.atan2(h.vx,-h.vz);pd+=clamp(angd(want,heading(h))*1.6,-1,1)*clamp((sp-8)/12,0,1)}}
    if(k==='car'&&TS.A.id===null){const tg=assistTgt(h,1.2,600);if(tg){IN.ay=Math.atan2(tg.x-h.x,-(tg.z-h.z));IN.ap=clamp(Math.atan2(tg.y-h.y,Math.hypot(tg.x-h.x,tg.z-h.z)),-.15,.7)}else IN.ay=lerpA(IN.ay,h.yaw,dt*.8)}
    if(TS.btn.fire)fire=true;else if(SET.autoFire&&h.S.gun&&h.gun>0){TS.autoT-=dt;const tg=assistTgt(h,k==='car'?1.2:.3,k==='car'?600:700);if(tg&&entHostile(tg))fire=true}}
  IN.col=clamp(col,-1,1);IN.pd=clamp(pd,-1,1);IN.cx=clamp(cx,-1,1);IN.cy=clamp(cy,-1,1);IN.thr=clamp(thr,-1,1);IN.st=clamp(st,-1,1);IN.aimYaw=IN.ay;IN.aimPitch=IN.ap;IN.fire=fire&&h.alive;
  return IN}
const lerpA=(a,b,k)=>a+angd(b,a)*Math.min(1,k);
