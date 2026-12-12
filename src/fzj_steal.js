// ---------------------------------------------------------------- stealing vehicles: a tip says where a faction parks something worth having
const stealOf=()=>CAR&&CAR.steal||null;
function stealTip(){if(stealOf())return null;const cap=20000+CAR.pilot.lvl*6000;const vs=VEH_ORDER.filter(v=>VEH[v].price&&VEH[v].price<=cap);if(!vs.length)return null;
  const f=pick(FACS.filter(x=>FAC[x]&&ownSites(x).some(s=>s.type!=='town')));if(!f)return null;const s=pick(ownSites(f).filter(x=>x.type!=='town'));const v=pick(vs);const p=landSpot(s.x,s.z,rnd(40,90));if(!p)return null;
  const cost=Math.round((200+VEH[v].price*.01)/50)*50;addDecision('steal_tip',{fac:facName(f),veh:t('veh.'+v),place:siteName(s.id),cr:nf(cost)},{f,v,site:s.id,x:p.x,z:p.z,cost},['yes','no']);return v}
EVR.steal_tip=(o,d)=>{if(o!=='yes'||stealOf())return;if(!canPay(d.cost))return logE('log.steal_broke');money(-d.cost);CAR.steal={f:d.f,v:d.v,site:d.site,x:d.x,z:d.z,ry:rnd(0,TAU),due:CAR.day+4,prog:0,guard:0};stealMarks();radio('ops','ops.steal_tip',{veh:t('veh.'+d.v),place:siteName(d.site)})};
function stealMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.steal);const S=stealOf();if(S)G.marks.push({x:S.x,z:S.z,k:'mark.steal',steal:1})}
function stealDay(){const S=stealOf();if(!S){if(CAR.day>8&&CAR.day%7===2&&Math.random()<.6)stealTip();return}if(CAR.day>S.due){CAR.steal=null;if(G)G.ents=G.ents.filter(e=>e.k!=='parked');stealMarks();logE('log.steal_moved',{veh:t('veh.'+S.v)})}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='parked')return d2(e,s);const k=VEH[e.v].kind,tn=FAC[e.fac]?FAC[e.fac].rgb.map(v=>.6+v*.4):W1;
  if(k==='heli'){const M=model(e.x,e.y,e.z,e.ry,0,0,1);drawMesh(MESH.heli,M,tn);drawMesh(MESH.rotor,M4.mul(M,model(0,HUB,0,.4,0,0,1)),W1)}
  else drawMesh(k==='plane'?(e.v==='talon'?MESH.talon:MESH.lark):e.v==='bulwark'?MESH.bulwark:e.v==='ironside'?MESH.ironside:MESH.mule,model(e.x,e.y,e.z,e.ry,0,0,1),tn)}}
function updSteal(dt){const S=stealOf();if(!S||!G||state!=='play')return;if(G.stealMk!==G.ents){G.stealMk=G.ents;stealMarks()}
  if(!G.ents.some(e=>e.k==='parked'))G.ents.push({k:'parked',v:S.v,fac:S.f,x:S.x,z:S.z,y:groundAt(S.x,S.z),ry:S.ry});
  const h=HL;if(!h||!h.alive)return;const d=Math.hypot(S.x-h.x,S.z-h.z);
  if(!S.guard&&d<450){S.guard=1;for(let i=0;i<5;i++){const a=rnd(0,TAU),r=rnd(25,70),e=infantry(S.x+Math.cos(a)*r,S.z+Math.sin(a)*r,'e',null);e.fac=S.f;e.btyG=1;e.grp='steal';G.ents.push(e)}}
  if(G.stealing){if(!h.onGround||d>40){G.stealing=0;G.prompt={k:'ui.steal_stop',age:0};return}
    S.prog+=dt/12;G.stP=(G.stP||0)-dt;if(G.stP<=0){G.stP=2;G.prompt={k:'ui.steal_prog',v:{n:Math.round(S.prog*100)},age:0};for(const e of G.ents)if(e.grp==='steal')e.hunt=1}
    if(S.prog>=1){G.stealing=0;stealDone(h)}}}
function stealDone(h){const S=stealOf();if(!S)return;const m=(h.mercs||[]).find(x=>x.st==='ok')||(h.mercs||[])[0];CAR.steal=null;G.ents=G.ents.filter(e=>e.k!=='parked');stealMarks();
  if(m){h.mercs=h.mercs.filter(x=>x!==m);m.st='leave';m.leaveUntil=CAR.day+1;m.hist.push({d:CAR.day,k:'hist.stole',v:{veh:t('veh.'+S.v)}});mercXP(m,40)}
  const g=addVehicle(S.v,true);g.hull=Math.round(g.hull*.5);g.stolen=S.f;addRep(S.f,-20,true);ldrMem(S.f,'mem.stole',{veh:t('veh.'+S.v)});deed('greed',2);deed('dare',1);
  radio('ops','ops.steal_done',{name:m?mercName(m):'',veh:t('veh.'+S.v)});logE('log.stole',{veh:t('veh.'+S.v),fac:facName(S.f)});
  addDecision('stolen',{veh:t('veh.'+S.v),cr:nf(Math.round(VEH[S.v].price*.45/50)*50)},{u:g.u},['keep','sell']);saveCareer()}
EVR.stolen=(o,d)=>{if(o!=='sell')return;const g=CAR.gar.find(x=>x.u===d.u);if(!g||g.u===CAR.act)return;const c=Math.round(VEH[g.v].price*.45/50)*50;
  for(const u of Object.values(g.eq||{}))delete CAR.items[u];CAR.gar=CAR.gar.filter(x=>x!==g);money(c);logE('log.chopped',{veh:t('veh.'+g.v),cr:nf(c)})};
function stealAction(h){const S=stealOf();if(!S||G.stealing||!landedOK(h)||Math.hypot(S.x-h.x,S.z-h.z)>40)return null;
  if(!(h.mercs||[]).length)return{k:'act.steal_need',fn:()=>{G.prompt={k:'ui.steal_need_crew',age:0}}};
  return{k:'act.steal',v:{veh:t('veh.'+S.v)},fn:()=>{G.stealing=1;G.stP=0;radio('pilot','pilot.steal_go')}}}
