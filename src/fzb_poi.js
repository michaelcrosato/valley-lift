// ---------------------------------------------------------------- off the map: strange places scattered across the valley, waiting for someone to fly over them
const POI_K=['ruin','wreck','hermit','spring','bunker','shrine','lookout','cache'];const POI_RE={spring:10,shrine:7};
function ensurePoi(){if(!CAR)return[];if(CAR.poi)return CAR.poi;const b=SITE.base,P=[];let tries=0;
  for(const k of POI_K.concat(POI_K.slice(0,4))){while(tries++<400){const x=rnd(-MAPR*.85,MAPR*.85),z=rnd(-MAPR*.85,MAPR*.85);if(terrH(x,z)<WATER+3)continue;if(b&&Math.hypot(b.x-x,b.z-z)<800)continue;
      if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<350)||P.some(p=>Math.hypot(p.x-x,p.z-z)<500))continue;P.push({id:uid(),k,x,z,found:0,used:-99});break}}
  return CAR.poi=P}
const poiUsable=p=>p.found&&(POI_RE[p.k]?CAR.day-p.used>=POI_RE[p.k]:p.used<0);
function poiMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.poi);for(const p of ensurePoi())if(poiUsable(p))G.marks.push({x:p.x,z:p.z,k:'poi.'+p.k,poi:1})}
function poiFind(p){if(p.found)return;p.found=1;addXP(30);deed('dare',.5);logE('log.poi_found',{place:t('poi.'+p.k)});radio('ops','ops.poi_found',{place:t('poi.'+p.k)});poiMarks()}
function updPoi(dt){if(!CAR||!G||state!=='play')return;const h=HL;if(!h||!h.alive)return;if(G.poiMk!==G.ents){G.poiMk=G.ents;poiMarks()}
  G.poiT=(G.poiT||0)-dt;const puff=G.poiT<=0;if(puff)G.poiT=.6;
  for(const p of ensurePoi()){const d=Math.hypot(p.x-h.x,p.z-h.z);if(!p.found&&d<220)poiFind(p);
    if(puff&&!p.found&&d<900)emit(p.x,terrH(p.x,p.z)+2,p.z,rnd(-.4,.4),2.5,rnd(-.4,.4),7,2,9,.62,.6,.58,.25,2,-.15);
    if(p.k==='bunker'&&!p.g&&d<500){p.g=1;for(let i=0;i<3;i++){const s=landSpot(p.x,p.z,rnd(20,50))||{x:p.x+i*5,z:p.z};const e=infantry(s.x,s.z,'e',null);e.fac=pick(FACS.filter(f=>f!=='relief'));e.hunt=1;e.btyG=1;e.grp='poi';G.ents.push(e)}}}}
function poiUse(p){const lvl=CAR.pilot.lvl;p.used=CAR.day;let v={};
  if(p.k==='ruin'){gainItem(rollItem(lvl+2,{r:3}));deed('dare',1)}
  else if(p.k==='wreck'){storeAdd('parts',10);gainItem(rollItem(lvl,{r:2}))}
  else if(p.k==='hermit'){const m=genMerc();m.lvl=lvl+2;m.fee=0;m.loy=60;ensureLife(m).quirk='loner';m.hist.push({d:CAR.day,k:'hist.hermit'});CAR.cands.unshift(m);v.name=mercName(m)}
  else if(p.k==='spring'){for(const m of CAR.crew)if(m.st!=='dead'){m.mood=clamp(m.mood+10,0,100);m.fat=0}}
  else if(p.k==='bunker'){storeAdd('arms',6);gainItem(rollItem(lvl+1,{r:3}))}
  else if(p.k==='shrine'){moodAll(4);deed('mercy',1);addRep('relief',2,true)}
  else if(p.k==='lookout'){for(const q of ensurePoi())if(!q.found){q.found=1}addXP(60)}
  else if(p.k==='cache'){const cr=Math.round(rnd(1500,3000)/50)*50;money(cr);deed('greed',1);addRep(pick(FACS.filter(f=>f!=='relief')),-3,true);v.cr=nf(cr)}
  logE('log.poi_'+p.k,v);poiMarks();saveCareer()}
function poiAction(h){if(!CAR||!CAR.poi||!landedOK(h))return null;for(const p of CAR.poi){if(!poiUsable(p)||Math.hypot(p.x-h.x,p.z-h.z)>70)continue;
    if(p.k==='bunker'&&G.ents.some(e=>e.grp==='poi'&&e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<200))return{k:'act.poi_guarded',wait:1,fn:()=>{}};return{k:'act.poi.'+p.k,fn:()=>poiUse(p)}}return null}
function poiHTML(){if(!CAR||!CAR.poi)return'';const f=CAR.poi.filter(p=>p.found);return`<p class="small dim">${th('poi.count',{n:f.length,total:CAR.poi.length})}</p>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+poiHTML()}
