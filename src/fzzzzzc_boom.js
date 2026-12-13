// ---------------------------------------------------------------- oil on the river: a tank truck has gone off a bridge and fuel oil is drifting downstream. Fly floating booms from base and lay them across the river ahead of the slick. Each boom holds back half of what reaches it. What gets past fouls the water for the towns below
const bmOf=()=>CAR&&CAR.bm||null;
const BM_V=4,BM_HOLD=3;
function bmMake(){for(let i=0;i<20;i++){const z0=rnd(-MAPR*.8,MAPR*.2),z1=z0+rnd(2600,3400),x0=riverX(z0),x1=riverX(z1);if(Math.abs(x0)>MAPR*.85||Math.abs(x1)>MAPR*.85||z1>MAPR*.88)continue;
    return{z:z0,fz:z1,left:1,booms:[],carry:0,hold:0,per:Math.round((420+CAR.pilot.lvl*20)/10)*10,st:'go'}}return null}
function bmStart(){if(bmOf())return null;const J=bmMake();if(!J)return null;CAR.bm=J;radio('ops','ops.bm_call');bmMarks();if(G)G.bmSp=0;saveCareer();return J}
function bmMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bm2);const J=bmOf();if(!J)return;G.marks.push({x:riverX(J.z),z:J.z,k:'mark.bm',bm2:1});G.marks.push({x:riverX(J.fz),z:J.fz,k:'mark.bm_end',bm2:1})}
function bmSpawn(){if(!G)return;G.bmSp=1;G.ents=G.ents.filter(e=>e.k!=='bmslick'&&e.k!=='bmboom');const J=bmOf();if(!J)return;G.ents.push({k:'bmslick',x:riverX(J.z),z:J.z,y:WATER,a:J.left});
  for(const b of J.booms)if(b.z>J.z)G.ents.push({k:'bmboom',x:riverX(b.z),z:b.z,y:WATER,ry:Math.atan2(riverX(b.z+1)-riverX(b.z-1),2)})}
function bmLoad(h){const J=bmOf();if(!J)return'no';if(J.carry)return'have';if(h&&freeSeats(h)<1)return'seats';J.carry=1;radio('pilot','pilot.bm_load');saveCareer();return'ok'}
function bmLay(){const J=bmOf();if(!J||!J.carry)return'no';const h=HL;J.booms.push({z:h.z});J.carry=0;J.hold=0;radio('pilot','pilot.bm_laid',{count:J.booms.filter(b=>b.z>J.z).length});bmSpawn();saveCareer();return'ok'}
function bmEnd(){const J=bmOf();if(!J)return;const held=1-J.left,cr=Math.round(J.per*held);if(cr>0)money(cr);if(J.left>.6){addRep('relief',-2,true)}else if(J.left<.3){addRep('relief',2,true);deed('mercy')}
  radio('ops',J.left>.6?'ops.bm_bad':J.left<.3?'ops.bm_good':'ops.bm_some',{p:Math.round(held*100),cr:nf(cr)});logE('log.bm',{p:Math.round(held*100),cr:nf(cr)});CAR.bm=null;CAR.bmN=(CAR.bmN||0)+1;bmMarks();bmSpawn();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.bm;return fs(h)-(J&&J.carry?1:0)}}
function bmAction(h){const J=bmOf();if(!J||J.carry||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||where()!=='base')return null;return{k:'act.bm_load',v:{},fn:()=>bmLoad(h)}}
function updBoom(dt){const J=bmOf();if(!J||!G||state!=='play')return;if(!G.bmSp)bmSpawn();const z0=J.z;J.z+=BM_V*dt;
  for(const b of J.booms)if(b.z>z0&&b.z<=J.z){J.left*=.5;radio('ops','ops.bm_caught',{p:Math.round(J.left*100)});bmSpawn()}
  const e=G.ents.find(e=>e.k==='bmslick');if(e){e.x=riverX(J.z);e.z=J.z;e.a=J.left}const m=G.marks.find(k=>k.bm2&&k.k==='mark.bm');if(m){m.x=riverX(J.z);m.z=J.z}
  if(J.z>=J.fz){bmEnd();return}const h=HL;if(!J.carry||!h||h.kind!=='heli'||h.onGround)return;
  const off=Math.abs(h.x-riverX(h.z)),agl=h.y-Math.max(terrH(h.x,h.z),WATER);if(off>60||h.z<J.z+80||h.z>J.fz){J.hold=0;return}
  if(agl>20||Math.hypot(h.vx,h.vz)>4){J.hold=0;G.prompt={k:'ui.bm_low',age:0};return}J.hold+=dt;G.prompt={k:'ui.bm_lay',v:{p:Math.min(100,Math.round(J.hold/BM_HOLD*100))},age:0};if(J.hold>=BM_HOLD)bmLay()}
function bmDay(){if(bmOf())return;if(CAR.day>6&&Math.random()<.03)bmStart()}
function bmHTML(){const J=bmOf();if(!J&&!CAR.bmN)return'';let s=`<div class="item"><b>${th('bm.title')}</b>`+(CAR.bmN?` ${chip(th('bm.n',{count:CAR.bmN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('bm.none')}</p></div>`;const ahead=J.booms.filter(b=>b.z>J.z).length,secs=Math.max(0,Math.round((J.fz-J.z)/BM_V));
  return s+`<p>${th('bm.go',{p:Math.round(J.left*100),s:secs})}</p><p>${th('bm.booms',{count:ahead})}</p><p>${th(J.carry?'bm.carry':'bm.get')}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+bmHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='bmslick'){const r=20+40*e.a;drawMesh(MESH.pad,model(e.x,e.y+.15,e.z,0,0,0,r/4,.05,r/2),[.08,.07,.06]);return}
  if(e.k==='bmboom'){for(let i=-4;i<=4;i++)drawMesh(MESH.drum,model(e.x+Math.cos(e.ry)*i*9,e.y,e.z-Math.sin(e.ry)*i*9,0,0,0,.6,.5,.6),[1,.75,.1]);return}return d2(e,s)}}
