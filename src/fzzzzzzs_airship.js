// ---------------------------------------------------------------- the drifting airship: a touring airship has lost both engines and drifts on the wind toward the mountains with its passengers aboard. Catch the end of its trailing mooring line, then tow it gently to the mast at a town. Tow too fast and the line snaps. A salvage crew would pay to see it come down in the hills, where they can strip it
const zpOf=()=>CAR&&CAR.zp||null;
const ZP_LINE=40,ZP_GRAB=8,ZP_HOLD=3,ZP_FAST=22,ZP_SNAP=3,ZP_BACK=50,ZP_MAST=40,ZP_LIMIT=1500,ZP_FAR=8000;
function zpMake(){const tw=towns();for(let k=0;k<30;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(3000,5000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.8||Math.abs(z)>MAPR*.8)continue;const y=Math.max(terrH(x,z),WATER)+160;const hd=a+rnd(-.8,.8);
    return{town:T.id,x,y,z,hd,vx:0,vz:0,st:'offer',t:0,hook:0,hold:0,strain:0,per:Math.round((70+CAR.pilot.lvl*5)/10)*10}}return null}
function zpStart(){if(zpOf())return null;const J=zpMake();if(!J)return null;CAR.zp=J;radio('ops','ops.zp_call',{town:siteName(J.town)});zpMarks();saveCareer();return J}
function zpTake(){const J=zpOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zp_take',{town:siteName(J.town)});zpEnts();zpMarks();saveCareer();return'ok'}
function zpMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zp2);const J=zpOf();if(!J)return;const T=SITE[J.town];if(J.st==='on'){G.marks.push({x:J.x,z:J.z,k:'mark.zp_ship',zp2:1,mv:1});if(!J.hook)return}
  if(T)G.marks.push({x:T.x,z:T.z,k:'mark.zp_mast',zp2:1})}
function zpEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zpship');const J=zpOf();if(!J||J.st!=='on')return;G.ents.push({k:'zpship',x:J.x,y:J.y,z:J.z})}
function zpHook(){const J=zpOf();if(!J||J.hook)return'no';J.hook=1;J.hold=0;J.strain=0;radio('pilot','pilot.zp_hook');radio('ops','ops.zp_salvage',{cr:nf(J.per*6)});zpMarks();saveCareer();return'ok'}
function zpMoor(){const J=zpOf();if(!J||!J.hook)return'no';const cr=J.per*5;money(cr);addXP(24);deed('honor',1);addRep('relief',1,true);const f=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(f))addRep(f,2,true);
  radio('ops','ops.zp_done',{cr:nf(cr)});logE('log.zp_done',{cr:nf(cr)});zpEnd('moored');return'ok'}
function zpSalvage(){const J=zpOf();if(!J||!J.hook)return'no';const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);addRep('relief',-3,true);radio('ops','ops.zp_sold',{cr:nf(cr)});logE('log.zp_sold',{cr:nf(cr)});zpEnd('salvaged');return'ok'}
function zpEnd(how){const J=zpOf();if(!J)return;if(how==='wrecked')radio('ops','ops.zp_wreck');if(how==='lost')radio('ops','ops.zp_lost');CAR.zpN=(CAR.zpN||0)+1;CAR.zpK=CAR.zpK||{moored:0,salvaged:0,wrecked:0,lost:0};if(CAR.zpK[how]!=null)CAR.zpK[how]++;
  CAR.zp=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zpship');zpMarks();saveCareer()}
function zpAction(h){const J=zpOf();if(!J||J.st!=='on'||!J.hook||!h||h.kind!=='heli')return null;const T=SITE[J.town];if(!T)return null;
  if(Math.hypot(J.x-T.x,J.z-T.z)<ZP_MAST&&Math.hypot(h.x-T.x,h.z-T.z)<150)return{k:'act.zp_moor',v:{},fn:()=>zpMoor()};return null}
function updAirship(dt){const J=zpOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='zpship'))zpEnts();J.t+=dt;if(J.t>=ZP_LIMIT){zpEnd('lost');return}
  const h=HL,T=SITE[J.town];
  if(J.hook&&h&&h.alive&&h.kind==='heli'){const sp=Math.hypot(h.vx,h.vz),u=sp>1?[h.vx/sp,h.vz/sp]:[J.x-h.x,J.z-h.z].map(v=>v/(Math.hypot(J.x-h.x,J.z-h.z)||1));
    const tx=h.x-u[0]*ZP_BACK,tz=h.z-u[1]*ZP_BACK,ty=h.y+ZP_LINE,k=Math.min(1,dt*.8);const ox=J.x,oz=J.z;J.x+=(tx-J.x)*k;J.z+=(tz-J.z)*k;J.y+=(ty-J.y)*k;J.vx=(J.x-ox)/dt;J.vz=(J.z-oz)/dt;
    h.vx*=1-.15*dt;h.vz*=1-.15*dt;J.strain=sp>ZP_FAST?J.strain+dt:Math.max(0,J.strain-dt);if(J.strain>0)G.prompt={k:'ui.zp_strain',age:0};
    if(J.strain>ZP_SNAP){J.hook=0;J.strain=0;radio('pilot','pilot.zp_snap');zpMarks()}else if(T&&Math.hypot(J.x-T.x,J.z-T.z)<ZP_MAST*2)G.prompt={k:'ui.zp_mast',age:0}}
  else{const w=windV();J.vx=w[0]*.5+Math.cos(J.hd)*4;J.vz=w[1]*.5+Math.sin(J.hd)*4;J.x+=J.vx*dt;J.z+=J.vz*dt;
    if(h&&h.alive&&h.kind==='heli'){const ly=J.y-ZP_LINE,d=Math.hypot(h.x-J.x,h.z-J.z,h.y-ly),rv=Math.hypot(h.vx-J.vx,h.vz-J.vz);
      if(d<ZP_GRAB&&rv<4){J.hold+=dt;G.prompt={k:'ui.zp_hold',v:{s:Math.max(0,Math.ceil(ZP_HOLD-J.hold))},age:0};if(J.hold>=ZP_HOLD)zpHook()}else{J.hold=Math.max(0,J.hold-dt);if(d<200)G.prompt={k:'ui.zp_near',age:0}}}}
  const e=G.ents.find(e=>e.k==='zpship');if(e){e.x=J.x;e.y=J.y;e.z=J.z;e.hd=Math.atan2(J.vx,J.vz)}const m=G.marks.find(k=>k.zp2&&k.mv);if(m){m.x=J.x;m.z=J.z}
  if(terrH(J.x,J.z)+15>J.y){zpEnd('wrecked');return}if(!T||Math.hypot(J.x-T.x,J.z-T.z)>ZP_FAR||Math.abs(J.x)>MAPR||Math.abs(J.z)>MAPR)zpEnd('lost')}
function zpDay(){const J=zpOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zp=null;zpMarks();saveCareer()}return}if(CAR.day>10&&Math.random()<.025)zpStart()}
function zpHTML(){const J=zpOf();if(!J&&!CAR.zpN)return'';const K=CAR.zpK||{moored:0,salvaged:0,wrecked:0,lost:0};let s=`<div class="item"><b>${th('zp.title')}</b>`+(CAR.zpN?` ${chip(th('zp.n',{a:K.moored,b:K.salvaged,c:K.wrecked+K.lost}),'#d8e0c0')}`:'');
  if(!J)return s+`<p>${th('zp.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zp.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('zp.take'),()=>{zpTake();renderUI()},{k:'zptake'})+'</div>';
  if(!J.hook)return s+`<p>${th('zp.on',{s:Math.max(0,Math.round(ZP_LIMIT-J.t))})}</p></div>`;
  return s+`<p>${th('zp.tow',{town:siteName(J.town)})}</p>`+B(th('zp.sell',{cr:nf(J.per*6)}),()=>{zpSalvage();renderUI()},{k:'zpsell'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zpHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='zpship')return d2(e,s);const r=e.hd||0;drawMesh(MESH.ball,model(e.x,e.y,e.z,r,0,0,9,9,32),[.82,.8,.74]);
  drawMesh(MESH.crate,model(e.x,e.y-10,e.z,r,0,0,2.5,2,7),[.45,.35,.25]);const J=zpOf(),h=HL;
  if(J&&J.hook&&h){for(let i=1;i<8;i++){const f=i/8;drawMesh(MESH.ball,model(e.x+(h.x-e.x)*f,e.y-10+(h.y-e.y+10)*f,e.z+(h.z-e.z)*f,0,0,0,.25,.25,.25),[.2,.2,.2])}}
  else drawMesh(MESH.pole,model(e.x,e.y-ZP_LINE,e.z,0,0,0,.6,(ZP_LINE-10)/9,.6),[.2,.2,.2])}}
