// ---------------------------------------------------------------- render
let W=1,H=1,DPR=1,VP=null,CW=1,CHh=1;
function resize(){DPR=Math.min(devicePixelRatio||1,1.5);W=Math.max(64,Math.round(innerWidth*DPR));H=Math.max(64,Math.round(innerHeight*DPR));glc.width=hc.width=W;glc.height=hc.height=H;CW=W/DPR;CHh=H/DPR;allocRT()}
addEventListener('resize',resize);resize();
function proj(x,y,z){const m=VP,cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15];if(cw<.5)return null;return[(cx/cw*.5+.5)*CW,(1-(cy/cw*.5+.5))*CHh,cw]}
function inView(x,y,z,r){const m=VP,cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15],k=r*2.2;
  return cw>-r&&cx>-cw-k&&cx<cw+k&&cy>-cw-k&&cy<cw+k}
M4.ortho=(l,r,b,t,n,f)=>new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);
for(const[P,n,v]of[[PR.pre,'uSrc',4],[PR.down,'uSrc',4],[PR.up,'uSrc',4],[PR.lum,'uSrc',4],[PR.adapt,'uLum',4],[PR.adapt,'uPrev',5],[PR.comp,'uScene',4],[PR.comp,'uBloom',5],[PR.comp,'uAdapt',6]]){gl.useProgram(P.p);u1i(P,n,v)}
function bindT(unit,t,target){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target||gl.TEXTURE_2D,t)}
// atmosphere on the CPU: sun colour and the sky light that objects see
const SUNI=22,ARG=6360,ART=6420,ABR=[.0058,.0135,.0331],ABM=.021;
function rsiJ(o,d,r){const b=o[0]*d[0]+o[1]*d[1]+o[2]*d[2],c=o[0]*o[0]+o[1]*o[1]+o[2]*o[2]-r*r,h=b*b-c;if(h<0)return[1e9,-1e9];const s=Math.sqrt(h);return[-b-s,-b+s]}
function trsJ(p,d){if(rsiJ(p,d,ARG)[0]>0)return[0,0,0];const t=rsiJ(p,d,ART)[1];if(t<=0)return[1,1,1];const ds=t/8;let r=0,m=0;
  for(let i=0;i<8;i++){const s=ds*(i+.5),h=Math.max(Math.hypot(p[0]+d[0]*s,p[1]+d[1]*s,p[2]+d[2]*s)-ARG,0);r+=Math.exp(-h/8);m+=Math.exp(-h/1.2)}
  return ABR.map(b=>Math.exp(-(b*r+ABM*1.1*m)*ds))}
function skyRad(alt,d,sun){const o=[0,ARG+alt,0],a=rsiJ(o,d,ART);if(a[1]<=0)return[0,0,0];let t0=Math.max(a[0],0),t1=a[1];const g=rsiJ(o,d,ARG);if(g[0]>0)t1=Math.min(t1,g[0]);
  const L=t1-t0,mu=d[0]*sun[0]+d[1]*sun[1]+d[2]*sun[2],pr=3/(16*Math.PI)*(1+mu*mu),gg=.76,pm=3/(8*Math.PI)*((1-gg*gg)*(1+mu*mu))/((2+gg*gg)*Math.pow(1+gg*gg-2*gg*mu,1.5));
  const sr=[0,0,0],sm=[0,0,0];let odr=0,odm=0;const N=12;
  for(let i=0;i<N;i++){const s0=i/N,s1=(i+1)/N,ta=t0+L*s0*s0,tb=t0+L*s1*s1,ds=tb-ta,tm=.5*(ta+tb),q=[d[0]*tm,ARG+alt+d[1]*tm,d[2]*tm];
    const h=Math.max(Math.hypot(q[0],q[1],q[2])-ARG,0),hr=Math.exp(-h/8)*ds,hm=Math.exp(-h/1.2)*ds;odr+=.5*hr;odm+=.5*hm;const ts=trsJ(q,sun);
    for(let c=0;c<3;c++){const at=Math.exp(-(ABR[c]*odr+ABM*1.1*odm))*ts[c];sr[c]+=hr*at;sm[c]+=hm*at}odr+=.5*hr;odm+=.5*hm}
  return[0,1,2].map(c=>SUNI*(sr[c]*ABR[c]*pr+sm[c]*ABM*pm)+SUNI*.012*ABR[c]*odr*sstep((sun[1]+.2)/.5))}
const ATM={alt:-1,sunCol:[1,1,1],zen:[0,0,0],hor:[0,0,0],gnd:[0,0,0],mie:[0,0,0]};
function updAtmo(alt){if(Math.abs(alt-ATM.alt)<Math.max(.002,alt*.01))return;ATM.alt=alt;
  const sc=trsJ([0,ARG+alt,0],SUND).map(v=>v*SUNI);ATM.sunCol=sc;ATM.zen=skyRad(alt,[0,1,0],SUND);
  const hz=[0,0,0],az=Math.atan2(SUND[2],SUND[0]);for(let i=0;i<6;i++){const a=az+i/6*TAU,e=.07,d=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)];const r=skyRad(alt,d,SUND);for(let c=0;c<3;c++)hz[c]+=r[c]/6}
  ATM.hor=hz;const alb=[.1,.11,.07],sy=Math.max(SUND[1],0);ATM.gnd=alb.map((a,c)=>a*(sc[c]*sy*.85+ATM.zen[c]*Math.PI*.8)/Math.PI);
  ATM.mie=sc.map(v=>v*.025)}
// point lights: explosions, flares, muzzle flashes; the eight that matter most go to the shaders
const PLB=new Float32Array(32),PCB=new Float32Array(24);let plN=0;const LC=[];
function gatherLights(eye){LC.length=0;
  for(const l of LIGHTS){const f=l.l/l.m;LC.push([l.x,l.y,l.z,l.r,l.c[0]*f,l.c[1]*f,l.c[2]*f])}
  for(const f of G.flares)LC.push([f.x,f.y,f.z,40,260,170,90]);
  for(const s of G.shots)if(s.k==='r')LC.push([s.x,s.y,s.z,14,90,50,20]);
  for(const m of G.missiles)LC.push([m.x,m.y,m.z,16,110,60,25]);
  for(const e of G.ents)if(e.hp<=0&&e.burn>0)LC.push([e.x,e.y+2,e.z,18,70,32,10]);
  for(const w of G.wrecks)if(w.t<40&&!w.water)LC.push([w.x,w.y+2,w.z,20,80*(1-w.t/40),36*(1-w.t/40),10*(1-w.t/40)]);
  for(const l of LC){const dx=l[0]-eye[0],dy=l[1]-eye[1],dz=l[2]-eye[2];l[7]=(l[4]+l[5]+l[6])*l[3]/(dx*dx+dy*dy+dz*dz+50)}
  LC.sort((a,b)=>b[7]-a[7]);plN=Math.min(8,LC.length);
  for(let i=0;i<plN;i++){const l=LC[i];PLB[i*4]=l[0];PLB[i*4+1]=l[1];PLB[i*4+2]=l[2];PLB[i*4+3]=l[3];PCB[i*3]=l[4];PCB[i*3+1]=l[5];PCB[i*3+2]=l[6]}}
function setCommon(P,eye,fogP,tnow,LVP){gl.useProgram(P.p);u3v(P,'uSunDir',SUND);u3v(P,'uSunCol',ATM.sunCol);u3v(P,'uSkyZen',ATM.zen);u3v(P,'uSkyHor',ATM.hor);u3v(P,'uGnd',ATM.gnd);
  u3v(P,'uMie',ATM.mie);u3v(P,'uCam',eye);u4v(P,'uFogP',fogP);u1f(P,'uOS',OS);u1f(P,'uTime',tnow);u1f(P,'uShT',1/SHS);u2f(P,'uRes',rw,rh);uM4(P,'uLVP',LVP);
  if(P.u.uPL&&plN){gl.uniform4fv(P.u.uPL,PLB.subarray(0,plN*4));gl.uniform3fv(P.u.uPC,PCB.subarray(0,plN*3))}u1i(P,'uPLN',plN);uM4(P,'uVP',VP);u1f(P,'uSink',0)}
let DP=null;const W1=[1,1,1],Z3=[0,0,0],EM=[0,0,0];
function drawMesh(m,M,tint,emis,flash){const P=DP;uM4(P,'uM',M);
  if(P!==PR.sh){u3v(P,'uTint',tint||W1);const e=emis||Z3;EM[0]=e[0]*4;EM[1]=e[1]*4;EM[2]=e[2]*4;u3v(P,'uEmis',EM);u1f(P,'uFlash',flash||0)}
  gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count)}
function drawInst(o){if(!o||!o.n)return;gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,o.mesh.count,o.n)}
const HM=new Float32Array(16);
function heliMatrix(h){HM.set([h.ax[0],h.ax[1],h.ax[2],0,h.ay[0],h.ay[1],h.ay[2],0,h.az[0],h.az[1],h.az[2],0,h.x,h.y,h.z,1]);return HM}
const DARKT=[.35,.33,.3],SOLT=[1,1,1],ENT=[.9,.75,.6],SURT=[.9,.95,1.1];
function drawWorld(eye,shadow,cx,cz){const R=shadow?170:2300;
  for(const p of PROPS){const dx=p.x-cx,dz=p.z-cz;if(dx*dx+dz*dz>R*R)continue;const rad=Math.max(p.sx,p.sz)*2;if(!shadow&&!inView(p.x,p.y+p.sy,p.z,rad))continue;
    if(shadow&&p.mesh===MESH.pad)continue;drawMesh(p.mesh,model(p.x,p.y,p.z,p.ry,0,0,p.sx,p.sy,p.sz),p.tint)}
  for(const e of G.ents){const dx=e.x-cx,dz=e.z-cz,d2=dx*dx+dz*dz;if(d2>(e.k==='inf'||e.k==='sol'?(shadow?90:900):R)**2)continue;if(!shadow&&!inView(e.x,e.y+1,e.z,4))continue;const fl=e.fl>0?.6:0;
    if(e.k==='aa'||e.k==='sam'){const dead=e.hp<=0,t=dead?DARKT:W1;drawMesh(MESH.aaBase,model(e.x,e.y,e.z,0,0,0,1),t);
      if(!dead)drawMesh(e.k==='aa'?MESH.aaHead:MESH.samHead,model(e.x,e.y+(e.k==='aa'?2.1:2.2),e.z,-e.yaw,e.k==='aa'?e.pitch:.45,0,1),t,Z3,fl);
      else drawMesh(MESH.wreck,model(e.x,e.y+.8,e.z,e.yaw,0,0,.8),DARKT)}
    else if(e.k==='inf'||e.k==='sol'){const bob=e.run?Math.abs(Math.sin(e.ph))*.12:0;const t=e.k==='inf'?ENT:e.surv?SURT:SOLT;
      if(e.hp<=0)drawMesh(MESH.soldier,model(e.x,e.y+.25,e.z,e.ry,-Math.PI/2,0,1),t);else{const pin=e.k==='inf'&&e.sup>=1;drawMesh(MESH.soldier,model(e.x,e.y+bob-(pin?.35:0),e.z,e.ry,e.run?-.12:pin?-.4:0,0,1),t,Z3,fl);if(!shadow)infExtra(e,bob-(pin?.35:0))}}
    else if(e.k==='crate')drawMesh(MESH.crate,model(e.x,e.y,e.z,.2,0,0,1.2),W1);
    else drawEnt2(e,shadow)}
  for(const w of G.wrecks){const dx=w.x-cx,dz=w.z-cz;if(dx*dx+dz*dz>R*R||w.water)continue;drawMesh(MESH.wreck,model(w.x,w.y+.6,w.z,w.ry,0,.2,1.6),DARKT)}
  for(const m of G.missiles){const sp=Math.hypot(m.vx,m.vy,m.vz)||1;drawMesh(MESH.missile,model(m.x,m.y,m.z,Math.atan2(-m.vx,-m.vz),Math.asin(m.vy/sp),0,1),W1)}
  for(const s of G.shots)if(s.k==='r'){const sp=Math.hypot(s.vx,s.vy,s.vz)||1;drawMesh(MESH.rocket,model(s.x,s.y,s.z,Math.atan2(-s.vx,-s.vz),Math.asin(clamp(s.vy/sp,-1,1)),0,1),W1)}
  const h=HL||titleHeli();if(h&&h.alive&&(shadow||SET.cam!==2||state!=='play'))drawVeh(h)}
// on the title screen the old Heron waits on its pad, rotor still
let TITLEH=null;function titleHeli(){if(state!=='title'||!SITE.base.pads.length)return null;if(!TITLEH||TITLEH.siteX!==SITE.base.x){try{TITLEH=newHeli(SITE.base.pads[0],SITE.base.a+Math.PI,{u:0,v:'heron',eq:{},hull:VEH.heron.hull,fuel:1,ammo:{gun:0,pod:0,fl:0},over:0});TITLEH.siteX=SITE.base.x;TITLEH.rpm=0}catch(e){TITLEH=null}}return TITLEH}
const hexRGB=c=>[parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255];
const RARRGB=RARITY.map(r=>hexRGB(r.col)),MERCT=[.75,.95,.8],TRKT=[.8,.78,.7];
// extra kit on a rifleman: modules add an officer's cap, a radio pack, a medic's bag
function infExtra(e,dy){}
function drawEnt2(e,shadow){const fl=e.fl>0?.6:0;if(e.k==='rh'){drawRival(e);return}
  if(e.k==='tech'||e.k==='truck'){const dead=e.hp<=0,t=dead?DARKT:FAC[e.fac]?FAC[e.fac].rgb.map(v=>.55+v*.45):TRKT;
    if(e.k==='tech'){drawMesh(MESH.mule,model(e.x,e.y,e.z,e.ry,0,0,1),t,Z3,fl);if(!dead)drawMesh(MESH.tmgT,model(e.x,e.y+2.05,e.z,(e.yaw?-e.yaw:e.ry),e.pitch||0,0,1),t)}
    else drawMesh(MESH.truck,model(e.x,e.y,e.z,e.ry,0,0,1),t,Z3,fl);return}
  if(e.k==='merc'){const bob=e.run?Math.abs(Math.sin(e.ph))*.12:0;if(e.down)drawMesh(MESH.soldier,model(e.x,e.y+.25,e.z,e.ry,-Math.PI/2,0,1),MERCT);else drawMesh(MESH.soldier,model(e.x,e.y+bob,e.z,e.ry,0,0,1),MERCT,Z3,fl);return}
  if(e.k==='bg'){drawMesh(MESH.aaBase,model(e.x,e.y,e.z,0,0,0,1),W1);drawMesh(MESH.aaHead,model(e.x,e.y+2.1,e.z,-e.yaw,e.pitch||.3,0,1),W1);return}
  if(e.k==='drop'){drawMesh(MESH.crate,model(e.x,e.y,e.z,.3,0,0,1.2),W1);return}
  if(e.k==='loot'){const c=RARRGB[e.it.r],b=Math.sin(G.t*2+e.ph)*.15;drawMesh(MESH.loot,model(e.x,e.y+.2+b,e.z,G.t*.8+e.ph,0,0,1.4),c,c.map(v=>v*.12));
    if(!shadow&&e.it.r>0)drawMesh(MESH.beam,model(e.x,e.y,e.z,0,0,0,1,e.it.r>2?1:.6,1),Z3,c.map(v=>v*(.25+e.it.r*.12)));return}}
function drawVeh(h){const k=h.kind;
  if(k==='heli'){let M=heliMatrix(h);if(h.sc!==1)M=M4.mul(M,model(0,0,0,0,0,0,h.sc));const armed=!!(h.S.gun||h.S.pod);
    drawMesh(armed?MESH.heliArmed:MESH.heli,M,vehTint(h,h.v==='ox'?[.85,.9,.8]:h.v==='shrike'?[.8,.82,.86]:h.v==='wren'?[.92,.8,.42]:h.v==='magpie'?[.95,.95,.97]:h.v==='stork'?[.62,.56,.48]:h.v==='kestrel'?[.55,.62,.5]:W1));
    drawMesh(MESH.rotor,M4.mul(M,model(0,HUB,0,h.rot,0,0,1)),W1);drawMesh(MESH.trotor,M4.mul(M,model(.34,2.05,9.75,0,h.trot,0,1)),W1);return}
  const M=heliMatrix(h);
  if(k==='car'){const m=h.v==='mule'||h.v==='dray'||h.v==='hare'||h.v==='jackal'?MESH.mule:h.v==='bulwark'?MESH.bulwark:MESH.ironside;drawMesh(m,M,vehTint(h,h.v==='dray'?[.9,.85,.7]:h.v==='jackal'?[.78,.7,.52]:h.v==='hare'?[.95,.62,.38]:W1));
    const tm=h.S.gun&&h.S.gun.turret?(h.v==='ironside'?MESH.tcanT:h.v==='bulwark'?MESH.tacT:MESH.tmgT):h.S.gun?MESH.tmgT:null;
    if(tm){const ty=h.v==='ironside'?2.25:h.v==='bulwark'?2.35:2.05;const rel=-(h.tyaw-h.yaw);drawMesh(tm,M4.mul(M,model(0,ty,h.v==='mule'||h.v==='hare'||h.v==='jackal'?.6:0,rel,h.tpitch,0,1)),W1)}return}
  drawMesh(h.v==='talon'?MESH.talon:MESH.lark,M,vehTint(h,h.v==='swift'?[.92,.9,.82]:W1));const pz=h.v==='talon'?-4.9:-3.9;drawMesh(MESH.prop,M4.mul(M,model(0,0,pz,0,0,h.rot,1)),W1)}
let LVP=new Float32Array(16),flareVis=0,ftAvg=16,rsT=0,curAd=0;
function updRS(dt){ftAvg=lerp(ftAvg,dt*1000,.05);rsT+=dt;if(rsT<2.5)return;
  if(ftAvg>21&&RS>.6){RS=Math.max(.6,RS-.1);rsT=0;allocRT()}else if(ftAvg<14.5&&RS<1){RS=Math.min(1,RS+.1);rsT=0;allocRT()}}
function sunOcc(eye){for(const d of[15,40,100,250,600,1200]){const x=eye[0]+SUND[0]*d,z=eye[2]+SUND[2]*d,y=eye[1]+SUND[1]*d;if(terrH(x,z,true)>y)return 0}return 1}
const CAM={eye:[0,50,0],tgt:[0,0,0],up:[0,1,0],fov:1.05,yaw:0,shx:0,shy:0,dist:20};
function render(dt){
  const tnow=performance.now()/1000;updRS(dt);
  const sh=G.shake*G.shake,eye=[CAM.eye[0]+(Math.random()-.5)*sh*.8,CAM.eye[1]+(Math.random()-.5)*sh*.8,CAM.eye[2]];
  const L=M4.look(eye,CAM.tgt,CAM.up);const PM=M4.persp(CAM.fov,W/H,SET.cam===2&&state==='play'?.35:.7,9000);VP=M4.mul(PM,L.m);
  const alt=.02+Math.max(0,eye[1])/1000;updAtmo(alt);gatherLights(eye);
  const fk=(G&&G.fogK)||0,fogP=[.00068*(1+fk*2.6),.0026,0,.97];
  // shadow map: a box around the helicopter, snapped to texels so edges do not crawl
  const fc=HL&&HL.alive?[HL.x,HL.y,HL.z]:CAM.tgt,c0=[fc[0],Math.max(fc[1]-20,groundAt(fc[0],fc[2])),fc[2]],E=120,le=[c0[0]+SUND[0]*600,c0[1]+SUND[1]*600,c0[2]+SUND[2]*600];
  const LV=M4.look(le,c0,[0,1,0]);LVP=M4.mul(M4.ortho(-E,E,-E,E,1,1500),LV.m);
  const hs=SHS/2,ox=LVP[12]*hs,oy=LVP[13]*hs;LVP[12]+=(Math.round(ox)-ox)/hs;LVP[13]+=(Math.round(oy)-oy)/hs;
  gl.bindFramebuffer(gl.FRAMEBUFFER,shFBO);gl.viewport(0,0,SHS,SHS);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,4);
  DP=PR.sh;gl.useProgram(DP.p);uM4(DP,'uLVP',LVP);u1f(DP,'uSink',0);
  const near=[];for(const c of chunks.values())if(Math.abs(c.x-c0[0])<CH*.5+E*1.6&&Math.abs(c.z-c0[2])<CH*.5+E*1.6)near.push(c);
  uM4(DP,'uM',model(0,0,0,0,0,0,1));for(const c of near){gl.bindVertexArray(c.vao);gl.drawElements(gl.TRIANGLES,c.n,gl.UNSIGNED_SHORT,0)}
  drawWorld(eye,true,c0[0],c0[2]);
  gl.useProgram(PR.shi.p);uM4(PR.shi,'uLVP',LVP);u1f(PR.shi,'uSink',0);for(const c of near){if(c.trees)drawInst(c.trees.a);drawInst(c.rocks)}
  gl.disable(gl.POLYGON_OFFSET_FILL);
  bindT(0,TXN2);bindT(1,TXN3,gl.TEXTURE_3D);bindT(2,shTex);
  const th=Math.tan(CAM.fov/2);
  gl.bindFramebuffer(gl.FRAMEBUFFER,RT.skyF);gl.viewport(0,0,RT.skyW,RT.skyH);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
  let S=PR.skylo;gl.useProgram(S.p);u3v(S,'uR',L.r);u3v(S,'uU',L.u);u3v(S,'uF',L.f);u2f(S,'uT',th*W/H,th);u1f(S,'uAlt',alt);u1f(S,'uSunI',SUNI);u1f(S,'uOS',OS);u3v(S,'uSunDir',SUND);
  gl.bindVertexArray(fsVAO);gl.drawArrays(gl.TRIANGLES,0,3);bindT(3,RT.sky);
  gl.bindFramebuffer(gl.FRAMEBUFFER,MSAA>1?RT.msF:RT.sceneF);gl.viewport(0,0,rw,rh);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // terrain, then forests and boulders by distance
  S=PR.ter;setCommon(S,eye,fogP,tnow,LVP);u1f(S,'uWater',WATER);const vis=[];
  for(const c of chunks.values()){if(!inView(c.x,(c.hmin+c.hmax)/2,c.z,CH*.75+(c.hmax-c.hmin)*.5))continue;vis.push(c);gl.bindVertexArray(c.vao);gl.drawElements(gl.TRIANGLES,c.n,gl.UNSIGNED_SHORT,0)}
  S=PR.inst;setCommon(S,eye,fogP,tnow,LVP);
  for(const c of vis){const d=Math.hypot(c.x-eye[0],c.z-eye[2]);if(c.trees&&d<2700)drawInst(d<760?c.trees.a:c.trees.b);if(d<1400)drawInst(c.rocks)}
  DP=PR.obj;setCommon(DP,eye,fogP,tnow,LVP);drawWorld(eye,false,eye[0],eye[2]);
  gl.depthMask(false);
  S=PR.sky;setCommon(S,eye,fogP,tnow,LVP);u3v(S,'uR',L.r);u3v(S,'uU',L.u);u3v(S,'uF',L.f);u2f(S,'uT',th*W/H,th);u1f(S,'uAlt',alt);u1f(S,'uSunI',SUNI);
  u3v(S,'uCamKm',[eye[0]/1000,alt,eye[2]/1000]);u1f(S,'uCloud',1-sstep((alt-1.6)/1.5));gl.bindVertexArray(fsVAO);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);
  S=PR.wat;setCommon(S,eye,fogP,tnow,LVP);u4v(S,'uBox',[eye[0]-3200,eye[2]-3200,6400,6400]);u1f(S,'uY',WATER);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(watVAO);gl.drawArrays(gl.TRIANGLES,0,6);
  // particles, tracers, lights
  ptN=0;drawParticles();
  for(const s of G.shots)if(s.k==='g'&&s.tr)pushP(s.x,s.y,s.z,.16,9,6,2.4,1,-s.vx*.022,-s.vy*.022,-s.vz*.022,3,0);else if(s.k==='r')pt(s.x,s.y,s.z,2.6,1,.6,.25,1);
  for(const s of G.eshots){const c=s.c;pushP(s.x,s.y,s.z,.2,c[0]*10,c[1]*10,c[2]*10,1,-s.vx*.024,-s.vy*.024,-s.vz*.024,3,0)}
  for(const s of G.fshots)pushP(s.x,s.y,s.z,.1,4,4,2,1,-s.vx*.02,-s.vy*.02,-s.vz*.02,3,0);
  for(const f of G.flares){pt(f.x,f.y,f.z,7,1,.8,.55,1);pt(f.x,f.y,f.z,2,1.6,1.5,1.3,1)}
  for(const m of G.missiles)pt(m.x,m.y,m.z,4,1,.7,.4,1);
  const h=HL;if(h&&h.alive&&h.kind!=='car'){const M=heliMatrix(h),P=(x,y,z)=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]];
    let p=P(-2.6,-.18,-.4);pt(p[0],p[1],p[2],.9,1,.1,.05,1);p=P(2.6,-.18,-.4);pt(p[0],p[1],p[2],.9,.1,1,.3,1);p=P(0,2.3,10.15);pt(p[0],p[1],p[2],.7,1,1,.9,1);
    if((tnow*1.1%1)<.1){p=P(0,1.9,1.2);pt(p[0],p[1],p[2],2.4,1,.08,.05,1);p=P(0,-1.25,-.5);pt(p[0],p[1],p[2],2,1,.08,.05,1)}}
  if(ptN){S=PR.pt;gl.useProgram(S.p);uM4(S,'uV',L.m);uM4(S,'uP',PM);u3v(S,'uCam',eye);u3v(S,'uSunDir',SUND);u3v(S,'uSunCol',ATM.sunCol);
    u3v(S,'uAmbP',ATM.zen.map((v,i)=>v*2.2+ATM.hor[i]*.6));u3v(S,'uFogC',ATM.hor);u1f(S,'uFogD',fogP[0]*.6);u1f(S,'uOS',OS);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindBuffer(gl.ARRAY_BUFFER,ptBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,PT.subarray(0,ptN*PTS));
    gl.bindVertexArray(ptVAO);gl.drawArraysInstanced(gl.TRIANGLES,0,6,ptN)}
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(fsVAO);
  if(MSAA>1){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.msF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.sceneF);gl.blitFramebuffer(0,0,rw,rh,0,0,rw,rh,gl.COLOR_BUFFER_BIT,gl.NEAREST)}
  bindT(4,RT.scene);S=PR.pre;gl.useProgram(S.p);let b=RT.bl[0];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);u2f(S,'uTx',.5/rw,.5/rh);u1f(S,'uThr',1.1);u1f(S,'uOS',OS);gl.drawArrays(gl.TRIANGLES,0,3);
  S=PR.down;gl.useProgram(S.p);for(let i=1;i<6;i++){const a=RT.bl[i-1];b=RT.bl[i];bindT(4,a.t);gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);u2f(S,'uTx',.5/a.w,.5/a.h);gl.drawArrays(gl.TRIANGLES,0,3)}
  S=PR.up;gl.useProgram(S.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  for(let i=5;i>0;i--){const a=RT.bl[i];b=RT.bl[i-1];bindT(4,a.t);gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);u2f(S,'uTx',1/a.w,1/a.h);gl.drawArrays(gl.TRIANGLES,0,3)}
  gl.disable(gl.BLEND);
  if(AUTOX){bindT(4,RT.scene);S=PR.lum;gl.useProgram(S.p);u1f(S,'uOS',OS);gl.bindFramebuffer(gl.FRAMEBUFFER,RT.lumF);gl.viewport(0,0,64,64);gl.drawArrays(gl.TRIANGLES,0,3);
    bindT(4,RT.lum);gl.generateMipmap(gl.TEXTURE_2D);const pv=RT.ad[curAd],nx=RT.ad[1-curAd];bindT(5,pv.t);S=PR.adapt;gl.useProgram(S.p);u1f(S,'uK',1-Math.exp(-dt*1.8));
    gl.bindFramebuffer(gl.FRAMEBUFFER,nx.f);gl.viewport(0,0,1,1);gl.drawArrays(gl.TRIANGLES,0,3);curAd=1-curAd;bindT(6,nx.t)}
  const sp=[eye[0]+SUND[0]*5000,eye[1]+SUND[1]*5000,eye[2]+SUND[2]*5000],m=VP;
  const sx=m[0]*sp[0]+m[4]*sp[1]+m[8]*sp[2]+m[12],sy=m[1]*sp[0]+m[5]*sp[1]+m[9]*sp[2]+m[13],sw=m[3]*sp[0]+m[7]*sp[1]+m[11]*sp[2]+m[15];
  let su=.5,sv=.5,vs=0;if(sw>0){su=sx/sw*.5+.5;sv=sy/sw*.5+.5;vs=clamp(Math.min(su,1-su,sv,1-sv)*6+.3,0,1)*sunOcc(eye)}
  flareVis=lerp(flareVis,vs,Math.min(1,dt*8));
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);bindT(4,RT.scene);bindT(5,RT.bl[0].t);
  S=PR.comp;gl.useProgram(S.p);
  u1f(S,'uBloomK',.06);u1f(S,'uExpo',AUTOX?1:.85);u1f(S,'uAuto',AUTOX?1:0);u1f(S,'uBlur',0);u1f(S,'uCA',.01+G.hurt*.05);
  u1f(S,'uTime',tnow);u1f(S,'uOS',OS);u1f(S,'uSunVis',flareVis);u1f(S,'uAsp',W/H);u1f(S,'uSat',1.04-G.hurt*.4);u2f(S,'uSun',su,sv);
  const sm=Math.max(ATM.sunCol[0],ATM.sunCol[1],ATM.sunCol[2])||1;u3v(S,'uFlareC',ATM.sunCol.map(v=>v/sm*.9));
  gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)}
