// ---------------------------------------------------------------- the valley railway: a little freight line between two towns keeps prices down while it runs; storms wash out the track and bandits hold up the train
const RAIL_STEP=25,RAIL_V=12,RAIL_FIX=450,RAIL_GUARD=600;
let RL=null;
function railPick(){const T=SITES.filter(s=>s.type==='town');let best=null,bs=1e9;
  for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],b=T[j],d=Math.hypot(a.x-b.x,a.z-b.z);if(d<1500||d>3600)continue;let wet=0;for(let k=1;k<20;k++){const f=k/20;if(terrH(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f)<=WATER)wet++}
    const sc=wet*400+Math.abs(d-2400);if(sc<bs){bs=sc;best=[a.id,b.id]}}
  if(!best&&T.length>1)best=[T[0].id,T[1].id];return best}
function railOf(){if(!CAR)return null;if(!CAR.rail){const p=railPick();if(!p)return null;CAR.rail={a:p[0],b:p[1],cut:null,raid:null,fixN:0,guardN:0}}return CAR.rail}
function railPath(){const R=railOf();if(!R)return null;if(RL&&RL.a===R.a&&RL.b===R.b)return RL;const A=SITE[R.a],Bt=SITE[R.b];const d=Math.hypot(Bt.x-A.x,Bt.z-A.z),n=Math.max(2,Math.round(d/RAIL_STEP)),pts=[];
  for(let i=0;i<=n;i++){const f=i/n,x=A.x+(Bt.x-A.x)*f,z=A.z+(Bt.z-A.z)*f;pts.push({x,z,y:Math.max(terrH(x,z),WATER+1.5)})}RL={a:R.a,b:R.b,pts,len:d,ry:Math.atan2(Bt.x-A.x,Bt.z-A.z)};return RL}
function railAt(s){const P=railPath();const f=clamp(s/P.len,0,1)*(P.pts.length-1),i=Math.min(P.pts.length-2,Math.floor(f)),u=f-i,p=P.pts[i],q=P.pts[i+1];return{x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u,z:p.z+(q.z-p.z)*u}}
const railOpen=()=>{const R=CAR&&CAR.rail;return!!R&&R.cut==null};
function railMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rail);const R=CAR&&CAR.rail;if(!R)return;if(R.cut!=null){const p=railAt(R.cut);G.marks.push({x:p.x,z:p.z,k:'mark.rail_cut',rail:1})}
  if(R.raid){const p=railAt(R.raid.s);G.marks.push({x:p.x,z:p.z,k:'mark.rail_raid',rail:1})}}
function railRaidFac(){const R=railOf(),own=[SITE[R.a].own,SITE[R.b].own];const h=FACS.filter(f=>hostileTo(f)&&!own.includes(f));return h.length?pick(h):pick(FACS.filter(f=>!own.includes(f)))||pick(FACS)}
function railDay(){const R=railOf();if(!R)return;const P=railPath();
  if(R.raid&&R.raid.day<CAR.day){if(G)G.ents=G.ents.filter(e=>e.grp!=='rail');R.raid=null;CAR.railRob={until:CAR.day+2};radio('ops','ops.rail_robbed');logE('log.rail_robbed')}
  if(CAR.railRob&&CAR.day>CAR.railRob.until)CAR.railRob=null;
  if(R.cut==null&&Math.random()<(seasonOf()==='spring'?.14:.07)+(wevOn('storm')?.18:0)){R.cut=Math.round(P.len*rnd(.2,.8));radio('ops','ops.rail_cut',{a:siteName(R.a),b:siteName(R.b)});logE('log.rail_cut')}
  else if(R.cut==null&&!R.raid&&CAR.day>2&&Math.random()<.12){R.raid={f:railRaidFac(),s:Math.round(P.len*rnd(.3,.7)),day:CAR.day+1,spawned:0};radio('ops','ops.rail_raid',{fac:facName(R.raid.f)})}
  railMarks()}
function railEnts(){if(!G)return;if(!G.ents.some(e=>e.k==='rail'))G.ents.push({k:'rail',x:0,z:0,y:0})}
function updRail(dt){const R=railOf();if(!R||!G||state!=='play')return;railEnts();const P=railPath();if(!G.marks||(R.cut!=null||R.raid)&&!G.marks.some(k=>k.rail))railMarks();
  const T=G.train=G.train||{s:0,dir:1,wait:3};let stopAt=null;
  if(R.cut!=null)stopAt=T.dir>0?R.cut-50:R.cut+50;if(R.raid&&((T.dir>0&&T.s<R.raid.s+5)||(T.dir<0&&T.s>R.raid.s-5)))stopAt=R.raid.s;
  if(T.wait>0)T.wait-=dt;else{let ns=T.s+T.dir*RAIL_V*dt;if(stopAt!=null&&((T.dir>0&&T.s<=stopAt&&ns>stopAt)||(T.dir<0&&T.s>=stopAt&&ns<stopAt)))ns=stopAt;
    if(stopAt!=null&&Math.abs(ns-stopAt)<.01){T.s=ns;if(R.cut!=null&&!R.raid){T.dir=-T.dir;T.wait=20}}else T.s=ns;
    if(T.s>=P.len){T.s=P.len;T.dir=-1;T.wait=25}if(T.s<=0){T.s=0;T.dir=1;T.wait=25}}
  G.trainP=railAt(T.s);
  const h=HL;if(R.raid&&h&&h.alive){const p=railAt(R.raid.s),d=Math.hypot(p.x-h.x,p.z-h.z);
    if(!R.raid.spawned&&d<900){R.raid.spawned=1;radio('pilot','pilot.rail_raiders');const n=3+(Math.random()*4|0);for(let i=0;i<n;i++){const a=rnd(0,TAU),e=infantry(p.x+Math.cos(a)*rnd(20,70),p.z+Math.sin(a)*rnd(20,70),'e',null);e.fac=R.raid.f;e.hunt=1;e.grp='rail';G.ents.push(e)}}
    else if(R.raid.spawned&&!G.ents.some(e=>e.grp==='rail'&&e.hp>0&&!e.surr&&!e.dead))railGuardWin()}}
function railGuardWin(){const R=railOf();if(!R||!R.raid)return;R.raid=null;R.guardN++;money(RAIL_GUARD);addXP(60);for(const id of[R.a,R.b]){const o=SITE[id].own;if(FAC[o])addRep(o,2,true)}
  radio('pilot','pilot.rail_saved',{cr:nf(RAIL_GUARD)});logE('log.rail_saved',{cr:nf(RAIL_GUARD)});railMarks();saveCareer()}
function railAction(h){const R=railOf();if(!R||R.cut==null||!G||!landedOK(h))return null;const p=railAt(R.cut);if(Math.hypot(p.x-h.x,p.z-h.z)>45)return null;
  return{k:'act.rail_fix',v:{cr:nf(RAIL_FIX)},fn:()=>{const H=holdOf();if((H.parts||0)<2){G.prompt={k:'ui.rail_parts',age:0};return}H.parts-=2;R.cut=null;R.fixN++;money(RAIL_FIX);addXP(40);
    for(const id of[R.a,R.b]){const o=SITE[id].own;if(FAC[o])addRep(o,1,true)}radio('pilot','pilot.rail_fixed',{cr:nf(RAIL_FIX)});logE('log.rail_fixed',{cr:nf(RAIL_FIX)});railMarks();saveCareer()}}}
{const f=midPrice;midPrice=function(s,g){let k=f(s,g);const R=CAR&&CAR.rail;if(R&&s&&(s.id===R.a||s.id===R.b)&&(g==='food'||g==='fuel'||g==='parts')){if(R.cut==null&&!CAR.railRob)k*=.92;else if(CAR.railRob)k*=1.08}return k}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='rail')return d2(e,s);const P=railPath();if(!P)return;const R=CAR.rail,E=CAM.eye,cs=Math.cos(P.ry),sn=Math.sin(P.ry),seg=P.len/(P.pts.length-1);
  for(let i=0;i<P.pts.length-1;i++){const p=P.pts[i],q=P.pts[i+1];if(Math.hypot(p.x-E[0],p.z-E[2])>1400)continue;const mid=(i+.5)*seg;if(R.cut!=null&&Math.abs(mid-R.cut)<seg){drawMesh(MESH.crate,model((p.x+q.x)/2,Math.min(p.y,q.y)-.2,(p.z+q.z)/2,P.ry,0,0,4,.5,6),[.36,.27,.18]);continue}
    const mx=(p.x+q.x)/2,my=(p.y+q.y)/2,mz=(p.z+q.z)/2,rx=-Math.atan2(q.y-p.y,seg);for(const o of[-.75,.75])drawMesh(MESH.crate,model(mx+cs*o,my+.25,mz-sn*o,P.ry,rx,0,.12,.12,seg),[.42,.4,.38]);
    for(let k=0;k<3;k++){const u=k/3;drawMesh(MESH.crate,model(p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u+.1,p.z+(q.z-p.z)*u,P.ry,0,0,2.4,.14,.35),[.3,.22,.15])}}
  const T=G.train;if(!T)return;for(let c=0;c<4;c++){const ps=railAt(T.s-T.dir*c*13);if(Math.hypot(ps.x-E[0],ps.z-E[2])>2500)continue;const loco=c===0;
    drawMesh(MESH.crate,model(ps.x,ps.y+1.6,ps.z,P.ry,0,0,2.4,loco?2.4:2.1,loco?10:11),loco?[.2,.24,.22]:[.45,.22,.15]);if(loco){drawMesh(MESH.pole,model(ps.x+Math.sin(P.ry)*T.dir*3,ps.y+3.6,ps.z+Math.cos(P.ry)*T.dir*3,0,0,0,.4,1.6,.4),[.12,.12,.12]);
      if(T.wait<=0)emit(ps.x+Math.sin(P.ry)*T.dir*3,ps.y+5,ps.z+Math.cos(P.ry)*T.dir*3,rnd(-.5,.5),rnd(2,4),rnd(-.5,.5),1,2,6,.6,.6,.6,.35,1,.2)}}}}
function railHTML(){const R=railOf();if(!R)return'';let s=`<div class="item"><b>${th('rail.title')}</b> ${R.cut!=null?chip(th('rail.cut'),'#ffb37a'):R.raid?chip(th('rail.raid'),'#ff8a8a'):chip(th('rail.open'),'#b7f0b7')}`;
  s+=`<p>${th('rail.line',{a:siteName(R.a),b:siteName(R.b)})}</p>`;if(R.cut!=null)s+=`<p class="small">${th('rail.cut_what',{cr:nf(RAIL_FIX)})}</p>`;if(R.raid)s+=`<p class="small">${th('rail.raid_what',{fac:facName(R.raid.f),cr:nf(RAIL_GUARD)})}</p>`;
  if(CAR.railRob)s+=`<p class="warn small">${th('rail.robbed')}</p>`;if(R.fixN||R.guardN)s+=`<p class="small">${th('rail.record',{a:R.fixN,b:R.guardN})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+railHTML()}
