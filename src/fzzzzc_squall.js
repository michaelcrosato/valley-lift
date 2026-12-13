// ---------------------------------------------------------------- storm probes: the valley's weather school pays for instruments dropped into the heart of a squall. Carry the probes out, climb into the cloud where the air throws you around and lightning finds you, and let them go. The closer to the core, the better the data
const SQ_N=4,SQ_R=180,SQ_CORE=60,SQ_AGL=150;
const sqOf=()=>CAR&&CAR.sq||null;
function sqMake(){const Bs=SITE.base;if(!Bs)return null;const cells=[];for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(1500,3000);const x=clamp(Bs.x+Math.cos(a)*d,-MAPR+400,MAPR-400),z=clamp(Bs.z+Math.sin(a)*d,-MAPR+400,MAPR-400);const b=rnd(0,TAU),v=rnd(2,4);cells.push({x,z,vx:Math.cos(b)*v,vz:Math.sin(b)*v,hit:0})}
  return{cells,per:Math.round((120+CAR.pilot.lvl*8)/10)*10,due:CAR.day+1,probes:0,left:SQ_N,got:0,core:0}}
function sqTake(){const o=CAR.sqOff;if(!o||sqOf())return'no';o.due=CAR.day+1;CAR.sq=o;CAR.sqOff=null;radio('ops','ops.sq_go',{count:SQ_N});sqEnts();sqMarks();saveCareer();return'ok'}
function sqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sq2);const J=sqOf();if(!J)return;J.cells.forEach((c,i)=>G.marks.push({x:c.x,z:c.z,k:'mark.sq_cell',sq2:1,i}))}
function sqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='sqcell');const J=sqOf();if(!J)return;J.cells.forEach((c,i)=>G.ents.push({k:'sqcell',i,x:c.x,z:c.z,y:terrH(c.x,c.z)+SQ_AGL+60}))}
function sqIn(h){const J=sqOf();if(!J||!h)return null;let best=null,bd=1e9;for(const c of J.cells){const d=Math.hypot(c.x-h.x,c.z-h.z);if(d<SQ_R&&d<bd){bd=d;best=c}}return best?{c:best,d:bd}:null}
function sqDrop(h){const J=sqOf();if(!J||!J.probes)return'none';const I=sqIn(h);if(!I)return'out';const agl=h.y-terrH(h.x,h.z);if(agl<SQ_AGL)return'low';
  J.probes--;J.left--;J.got++;I.c.hit++;const core=I.d<SQ_CORE;if(core)J.core++;radio('pilot',core?'pilot.sq_core':'pilot.sq_drop');emit(h.x,h.y-2,h.z,0,-6,0,.6,.3,.6,1,.6,.2,.6,4,.3);
  if(!J.left)sqEnd();else saveCareer();return core?'core':'ok'}
function sqEnd(){const J=sqOf();if(!J)return 0;CAR.sq=null;const both=J.cells.every(c=>c.hit>0);const pay=J.got*J.per+Math.round(J.core*J.per/2)+(both?150:0);
  if(pay){money(pay);addXP(6+J.got*2+J.core);if(J.core>=2)deed('dare')}CAR.sqN=(CAR.sqN||0)+(J.got?1:0);radio('ops',pay?'ops.sq_paid':'ops.sq_none',{cr:nf(pay),count:J.core});
  logE('log.sq_done',{cr:nf(pay),count:J.got});if(G)G.ents=G.ents.filter(e=>e.k!=='sqcell');sqMarks();saveCareer();return pay}
function sqAction(h){const J=sqOf();if(!J||!h||h.kind!=='heli')return null;
  if(h.onGround&&landedOK(h)&&where()==='base'&&J.left>J.probes)return{k:'act.sq_load',v:{count:J.left-J.probes},fn:()=>{J.probes=J.left;radio('pilot','pilot.sq_loaded',{count:J.probes});saveCareer()}};
  if(h.onGround||!J.probes||!sqIn(h))return null;if(h.y-terrH(h.x,h.z)<SQ_AGL){G.prompt={k:'ui.sq_climb',v:{m:SQ_AGL},age:0};return null}
  return{k:'act.sq_drop',v:{count:J.probes},fn:()=>sqDrop(h)}}
function updSquall(dt){const J=sqOf();if(!J||!G||state!=='play')return;const W=typeof windV==='function'?windV():[0,0];
  J.cells.forEach(c=>{c.x=clamp(c.x+(c.vx+W[0]*.5)*dt,-MAPR+300,MAPR-300);c.z=clamp(c.z+(c.vz+W[1]*.5)*dt,-MAPR+300,MAPR-300)});
  G.sqT=(G.sqT||0)-dt;if(G.sqT<=0){G.sqT=1;sqMarks()}const E=G.ents.filter(e=>e.k==='sqcell');if(E.length!==J.cells.length)sqEnts();else E.forEach(e=>{const c=J.cells[e.i];e.x=c.x;e.z=c.z;e.y=terrH(c.x,c.z)+SQ_AGL+60});
  const h=HL;if(!h||!h.alive||h.kind!=='heli'||h.onGround)return;const I=sqIn(h);if(!I)return;const k=I.d<SQ_CORE?2:1;
  h.vx+=rnd(-1,1)*14*k*dt;h.vz+=rnd(-1,1)*14*k*dt;h.vy+=rnd(-1,1)*10*k*dt;if(Math.random()<dt*2)rumble(.25*k,.2);
  if(Math.random()<dt*3)emit(h.x+rnd(-20,20),h.y+rnd(5,20),h.z+rnd(-20,20),0,-25,0,.7,.2,.15,.75,.8,.9,.5,1,0);
  if(!(G.skyT>0)&&typeof skyStrike==='function'&&Math.random()<dt*.006*k)skyStrike(h)}
function sqDay(){const J=sqOf();if(J){if(CAR.day>=J.due)sqEnd();return}if(CAR.sqOff&&CAR.day>CAR.sqOff.due)CAR.sqOff=null;const se=seasonOf();
  if(!CAR.sqOff&&CAR.day>2&&(se==='spring'||se==='summer')&&Math.random()<(wevOn('storm')?.4:.08))CAR.sqOff=sqMake()}
function sqHTML(){const J=sqOf(),o=CAR.sqOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('sq.title')}</b>`+(CAR.sqN?` ${chip(th('sq.n',{count:CAR.sqN}),'#c8d4ff')}`:'');
  if(J)s+=`<p>${th('sq.on',{count:J.left})}</p><p>${th('sq.carry',{count:J.probes})}</p><p class="small">${th('sq.how',{m:SQ_AGL})}</p>`;
  else s+=`<p>${th('sq.offer',{count:SQ_N,cr:nf(o.per)})}</p><p class="small">${th('sq.how',{m:SQ_AGL})}</p>`+B(th('sq.take'),()=>{sqTake();renderUI()},{k:'sqt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+sqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='sqcell')return d2(e,s);
  drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,SQ_R*1.6,50,SQ_R*1.6),[.32,.34,.4]);drawMesh(MESH.crate,model(e.x,e.y+55,e.z,0,0,0,SQ_CORE*2,90,SQ_CORE*2),[.22,.23,.28])}}
