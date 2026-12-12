// ---------------------------------------------------------------- forward points: fuel drums and an ammo tent anywhere you can land, kept stocked by truck
const farps=()=>CAR.farps||(CAR.farps=[]);
const FARP_MAX=3;
function farpNear(x,z,r){return farps().find(f=>Math.hypot(f.x-x,f.z-z)<r)}
function farpCanBuild(h){if(!landedOK(h)||h.kind!=='heli'||farps().length>=FARP_MAX)return false;if(dist2(SITE.base,h)<700||SITES.some(s=>dist2(s,h)<s.ro+250))return false;if(farpNear(h.x,h.z,400))return false;if(terrH(h.x,h.z)<WATER+1)return false;return true}
function farpBuild(h){if(partsN()<1||((CAR.store||{}).fuel||0)<2)return'stores';storeTake('parts',1);storeTake('fuel',2);const F={id:uid(),x:h.x+6,z:h.z+6,fuel:4,ammo:2,day:CAR.day,n:farps().length+1};farps().push(F);
  farpEnts();logE('log.farp_built');radio('pilot','pilot.farp_built');saveCareer();return'ok'}
function farpEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='farp');for(const f of farps())G.ents.push({k:'farp',id:f.id,x:f.x,z:f.z,y:groundAt(f.x,f.z)});
  G.marks=(G.marks||[]).filter(k=>!k.farp);for(const f of farps())G.marks.push({x:f.x,z:f.z,k:'mark.farp',farp:1})}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='farp')return d2(e,s);drawMesh(MESH.tent,model(e.x,e.y,e.z,.3,0,0,1),W1);
  for(let i=0;i<3;i++)drawMesh(MESH.drum,model(e.x+5+i*1.1,groundAt(e.x+5+i*1.1,e.z-3),e.z-3,0,0,0,1),[.55,.45,.3]);drawMesh(MESH.crate,model(e.x-4,groundAt(e.x-4,e.z+2),e.z+2,.4,0,0,1.1),W1)}}
function updFarp(dt){if(!G||state!=='play')return;if(G.farpMk!==G.ents){G.farpMk=G.ents;farpEnts()}const h=HL;if(!h||!h.alive||!landedOK(h))return;const F=farpNear(h.x,h.z,45);if(!F)return;const S=h.S;
  let busy=false;
  if(h.fuel<.999&&F.fuel>0){const add=Math.min(1-h.fuel,dt*.05);h.fuel+=add;F.used=(F.used||0)+add;if(F.used>=.5){F.used-=.5;F.fuel--}busy=true}
  if(F.ammo>0){if(S.gun&&h.gun<S.gun.ammo){h.gun=Math.min(S.gun.ammo,h.gun+Math.ceil(dt*S.gun.ammo/8));busy=true}if(h.flr<S.flares){G.fpF=(G.fpF||0)+dt*3;while(G.fpF>1){G.fpF--;h.flr=Math.min(S.flares,h.flr+1)}busy=true}
    if(S.pod&&h.rkt<S.pod.ammo){G.fpR=(G.fpR||0)+dt*Math.max(1,S.pod.ammo/10);while(G.fpR>1){G.fpR--;h.rkt=Math.min(S.pod.ammo,h.rkt+1)}busy=true}
    if(busy){F.aU=(F.aU||0)+dt;if(F.aU>=12){F.aU=0;F.ammo--}}}
  if(h.engHP<100||h.tailHP<100){h.engHP=Math.min(100,h.engHP+dt*8);h.tailHP=Math.min(100,h.tailHP+dt*8);if(h.engHP>=100&&h.fuel>0)h.eng=true;busy=true}
  if(busy)G.service=true;else if(!F.fuel&&h.fuel<.999&&!(G.fpE>0)){G.fpE=6;G.prompt={k:'ui.farp_empty',age:0}}if(G.fpE>0)G.fpE-=dt}
function farpAction(h){if(!farpCanBuild(h))return null;return{k:'act.farp_build',fn:()=>{if(farpBuild(h)==='stores')G.prompt={k:'ui.farp_need',age:0}}}}
function farpSend(F){if(F.truck)return'busy';if(!CAR.gar.some(g=>VEH[g.v].kind==='car'))return'truck';const fu=(CAR.store||{}).fuel||0;if(fu<2&&partsN()<1)return'stores';
  const a=Math.min(2,fu);storeTake('fuel',a);const p=partsN()>=1?1:0;if(p)storeTake('parts',1);F.truck={fuel:a*2,ammo:p*2};logE('log.farp_truck',{n:F.n});saveCareer();return'ok'}
function farpDay(){for(const F of farps().slice()){
  if(F.truck){if(Math.random()<.15){logE('log.farp_truck_lost',{n:F.n})}else{F.fuel=Math.min(10,F.fuel+F.truck.fuel);F.ammo=Math.min(6,F.ammo+F.truck.ammo);logE('log.farp_stocked',{n:F.n})}F.truck=null}
  const near=SITES.find(s=>FAC[s.own]&&s.own!=='you'&&hostileTo(s.own)&&Math.hypot(s.x-F.x,s.z-F.z)<1600);
  if(near&&Math.random()<.1){if(Math.random()<.5){CAR.farps=farps().filter(x=>x!==F);logE('log.farp_burned',{n:F.n,fac:facName(near.own)})}else{F.fuel=0;F.ammo=0;logE('log.farp_looted',{n:F.n,fac:facName(near.own)})}}}
  if(G)farpEnts()}
function farpHTML(){const L=farps();let h=`<h3>${th('farp.title')}</h3><div class="item"><p class="small">${th('farp.note',{n:FARP_MAX})}</p>`;
  L.forEach((F,i)=>{h+=`<p><b>${th('farp.name',{n:F.n})}</b> ${chip(th('farp.fuel',{count:F.fuel}),'#ffd35a')} ${chip(th('farp.ammo',{count:F.ammo}),'#9cf')}${F.truck?' '+chip(th('farp.truck_on'),'#9effb0'):''}</p>`;
    if(!F.truck)h+=B(th('farp.send'),()=>{const r=farpSend(F);if(r!=='ok')toast(t('farp.no_'+r));renderUI()},{k:'frs'+i});
    h+=B(th('farp.drop'),()=>{CAR.farps=farps().filter(x=>x!==F);farpEnts();renderUI()},{k:'frd'+i})});
  return h+'</div>'}
{const bb=TAB.base;TAB.base=()=>bb()+farpHTML()}
