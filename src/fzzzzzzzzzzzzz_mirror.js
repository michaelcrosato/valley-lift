// ---------------------------------------------------------------- the telescope mirror: a glassworks has ground a new mirror for the observatory up on the peak. Sling it under the helicopter and fly it up there without jolting it, because a hard yank or a fast dash can crack the glass. Set it down gently on the pad by the dome. A dealer in a far town would pay more for it, no questions asked
const jhOf=()=>CAR&&CAR.jh||null;
const JH_ROPE=20,JH_WORKS=60,JH_JOLT=8,JH_SHAKE=25,JH_FAST=40,JH_SPEED=10,JH_DRAG=40,JH_PAD=15,JH_LO=18,JH_HI=26,JH_SET=4,JH_DEAL=80,JH_SMOOTH=30,JH_LIMIT=1200;
const jhLand=(x,z)=>Math.abs(x)<MAPR*.88&&Math.abs(z)<MAPR*.88&&terrH(x,z)>WATER+3;
function jhMake(){const tw=towns();if(tw.length<3)return null;for(let k=0;k<40;k++){const W=pick(tw);if(!W)continue;let ox=0,oz=0,oh=-1e9;
    for(let i=0;i<40;i++){const a=Math.random()*TAU,r=rnd(2000,4000),x=W.x+Math.cos(a)*r,z=W.z+Math.sin(a)*r;if(!jhLand(x,z))continue;const g=terrH(x,z);if(g>oh){oh=g;ox=x;oz=z}}
    if(oh<-1e8)continue;let D=null,dd=-1;for(const o of tw){if(o.id===W.id)continue;const d=Math.hypot(o.x-ox,o.z-oz);if(d>dd){dd=d;D=o}}if(!D)continue;
    const N=jwNear(ox,oz)||W,own=SITE[N.id]&&SITE[N.id].own;
    return{works:W.id,deal:D.id,near:N.id,ox,oz,own:FACS.includes(own)?own:null,st:'offer',ph:'load',t:0,hold:0,stress:0,cracked:0,lv:null,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jhStart(){if(jhOf())return null;const J=jhMake();if(!J)return null;CAR.jh=J;radio('ops','ops.jh_call',{town:siteName(J.works)});jhMarks();saveCareer();return J}
function jhTake(){const J=jhOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jh_take',{town:siteName(J.works)});jhEnts();jhMarks();saveCareer();return'ok'}
function jhMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jh2);const J=jhOf();if(!J)return;const W=SITE[J.works];if(J.st==='offer'||J.ph==='load'){if(W)G.marks.push({x:W.x,z:W.z,k:'mark.jh_works',jh2:1});return}
  G.marks.push({x:J.ox,z:J.oz,k:'mark.jh_dome',jh2:1});const D=SITE[J.deal];if(D)G.marks.push({x:D.x,z:D.z,k:'mark.jh_dealer',jh2:1})}
function jhEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jhdome'&&e.k!=='jhcrate');const J=jhOf();if(!J||J.st!=='on')return;G.ents.push({k:'jhdome',x:J.ox,y:terrH(J.ox,J.oz),z:J.oz});
  const W=SITE[J.works],h=HL;if(J.ph==='load'){if(W)G.ents.push({k:'jhcrate',x:W.x+12,y:terrH(W.x+12,W.z),z:W.z})}else G.ents.push({k:'jhcrate',x:h?h.x:J.ox,y:h?h.y-JH_ROPE:0,z:h?h.z:J.oz})}
function jhLoad(){const J=jhOf();if(!J||J.st!=='on'||J.ph!=='load')return'no';J.ph='carry';J.lv=null;addXP(3);radio('pilot','pilot.jh_load');jhEnts();jhMarks();saveCareer();return'ok'}
function jhPay(){const J=jhOf();if(!J||J.ph!=='carry')return;let cr,how;if(J.cracked){cr=J.per*2;how='cracked';if(J.own)addRep(J.own,-1,true)}
  else{cr=J.per*6;how='intact';if(J.stress<JH_SMOOTH){cr+=J.per;how='smooth'}deed('honor',1);if(J.own)addRep(J.own,1,true)}
  money(cr);addXP(10);radio('ops','ops.jh_'+how,{cr:nf(cr)});logE('log.jh',{cr:nf(cr)});jhEnd(how)}
function jhSell(){const J=jhOf();if(!J||J.ph!=='carry')return'no';const cr=J.cracked?J.per*2:J.per*8;money(cr);deed('greed',1);if(J.own)addRep(J.own,-3,true);addXP(6);radio('ops','ops.jh_sold',{cr:nf(cr)});logE('log.jh',{cr:nf(cr)});jhEnd('sold');return'ok'}
function jhAction(h){const J=jhOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;if(J.ph==='load'){const W=SITE[J.works];if(W&&Math.hypot(h.x-W.x,h.z-W.z)<JH_WORKS)return{k:'act.jh_load',v:{},fn:()=>jhLoad()};return null}
  const D=SITE[J.deal];if(D&&Math.hypot(h.x-D.x,h.z-D.z)<JH_DEAL)return{k:'act.jh_sell',v:{},fn:()=>jhSell()};return null}
function jhEnd(how){CAR.jhN=(CAR.jhN||0)+1;CAR.jhK=CAR.jhK||{smooth:0,intact:0,cracked:0,sold:0,lost:0};if(CAR.jhK[how]!=null)CAR.jhK[how]++;CAR.jh=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jhdome'&&e.k!=='jhcrate');jhMarks();saveCareer()}
function updMirror(dt){const J=jhOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jh2))jhMarks();if(!G.ents.some(e=>e.k==='jhdome'))jhEnts();J.t+=dt;
  if(J.t>JH_LIMIT){if(J.own)addRep(J.own,-1,true);radio('ops','ops.jh_lost');jhEnd('lost');return}if(J.ph!=='carry')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;
  const vx=h.vx||0,vy=h.vy||0,vz=h.vz||0,v=Math.hypot(vx,vy,vz),agl=h.y-Math.max(terrH(h.x,h.z),WATER);const cr=G.ents.find(e=>e.k==='jhcrate');if(cr){cr.x=h.x;cr.y=h.y-JH_ROPE;cr.z=h.z}
  if(!J.cracked&&dt>0){let add=0;if(J.lv){const acc=Math.hypot(vx-J.lv[0],vy-J.lv[1],vz-J.lv[2])/dt;if(acc>JH_JOLT)add+=JH_SHAKE*dt}if(Math.hypot(vx,vz)>JH_FAST)add+=JH_SPEED*dt;if(agl<JH_ROPE-2&&v>5)add+=JH_DRAG*dt;
    J.stress=Math.min(100,J.stress+add);if(J.stress>=100){J.cracked=1;radio('pilot','pilot.jh_crack');saveCareer()}}J.lv=[vx,vy,vz];
  const dp=Math.hypot(h.x-J.ox,h.z-J.oz);if(dp<JH_PAD&&agl>=JH_LO&&agl<=JH_HI&&v<2){J.hold+=dt;G.prompt={k:'ui.jh_down',v:{s:Math.max(0,Math.ceil(JH_SET-J.hold))},age:0};if(J.hold>=JH_SET)jhPay();return}
  J.hold=0;if(dp<150){G.prompt={k:'ui.jh_set',v:{lo:JH_LO,hi:JH_HI},age:0};return}if(!J.cracked&&J.stress>0)G.prompt={k:'ui.jh_jolt',v:{p:Math.round(J.stress)},age:0}}
function jhDay(){const J=jhOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jh=null;jhMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jhStart()}
function jhHTML(){const J=jhOf();if(!J&&!CAR.jhN)return'';const K=CAR.jhK||{smooth:0,intact:0,cracked:0,sold:0,lost:0};let s=`<div class="item"><b>${th('jh.title')}</b>`+(CAR.jhN?` ${chip(th('jh.n',{a:K.smooth+K.intact,b:K.cracked,c:K.sold,d:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jh.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jh.offer',{town:siteName(J.works),cr:nf(J.per*6)})}</p>`+B(th('jh.take'),()=>{jhTake();renderUI()},{k:'jhtake'})+'</div>';
  return s+`<p>${th(J.ph==='load'?'jh.load':J.cracked?'jh.cracked':'jh.carry',{town:siteName(J.works),deal:siteName(J.deal),p:Math.round(J.stress),m:Math.max(0,Math.ceil((JH_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jhHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jhdome'){drawMesh(MESH.crate,model(e.x-16,e.y+2,e.z,0,0,0,5,2,5),[.82,.82,.8]);drawMesh(MESH.ball,model(e.x-16,e.y+4,e.z,0,0,0,4.6,4.6,4.6),[.93,.93,.96]);drawMesh(MESH.pad,model(e.x,e.y+.1,e.z,0,0,0,6,1,6),[.5,.5,.48]);return}
  if(e.k!=='jhcrate')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y+.8,e.z,0,0,0,1.8,.8,1.8),[.6,.48,.32]);drawMesh(MESH.ball,model(e.x,e.y+1.7,e.z,0,0,0,1.5,.12,1.5),[.85,.88,.92])}}
