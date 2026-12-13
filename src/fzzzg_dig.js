// ---------------------------------------------------------------- old ground: find a buried settlement from the air by its crop marks (they show only in low sun or a dry spell), fly the diggers in, keep looters off, and decide where the finds go
const DIG_R=600,DIG_DAYS=4;
const digOf=()=>CAR&&CAR.dig||null;
const digLight=()=>(typeof flmGold==='function'&&flmGold())||(CAR.tmp&&CAR.tmp.w>0);
function digMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;
  for(let i=0;i<50;i++){const a=rnd(0,TAU),d=rnd(1200,2600),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.88||Math.abs(z)>MAPR*.88||terrH(x,z)<=WATER+3)continue;
    if(typeof sprFlat==='function'&&sprFlat(x,z)>.2)continue;if(SITES.some(o=>Math.hypot(o.x-x,o.z-z)<(o.ro||200)+300))continue;const b=rnd(0,TAU),o=rnd(0,DIG_R*.7);
    return{site:s.id,x:+x.toFixed(1),z:+z.toFixed(1),cx:+(x+Math.cos(b)*o).toFixed(1),cz:+(z+Math.sin(b)*o).toFixed(1),ph:'survey',fee:Math.round((300+CAR.pilot.lvl*15)/10)*10,due:CAR.day+5,finds:0,day0:0,loot:0,lootSp:0,crew:0,supp:0}}return null}
function digMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.dig);const D=digOf();if(!D)return;const s=SITE[D.site];
  if(D.ph==='survey')G.marks.push({x:D.cx,z:D.cz,k:'mark.dig_area',dig:1});
  else if(D.ph==='found'&&!D.crew)G.marks.push({x:s.x,z:s.z,k:'mark.dig_crew',dig:1});
  else if(D.ph==='home')G.marks.push({x:s.x,z:s.z,k:'mark.dig_home',dig:1});
  if(D.ph!=='survey'&&D.ph!=='home')G.marks.push({x:D.x,z:D.z,k:'mark.dig_site',dig:1})}
function digTake(){const o=CAR.digOff;if(!o||digOf())return'no';CAR.dig=o;CAR.digOff=null;radio('ops','ops.dig_go',{place:siteName(o.site)});digMarks();saveCareer();return'ok'}
function digAlive(){return G?G.ents.filter(e=>e.grp==='dig'&&e.hp>0&&!e.gone).length:0}
function digEnd(why){const D=digOf();if(!D)return;CAR.dig=null;if(G){G.ents=G.ents.filter(e=>e.k!=='digsite');digMarks()}const s=SITE[D.site];
  if(why==='late'){if(FAC[s.own])addRep(s.own,-1,true);logE('log.dig_late',{place:siteName(D.site)})}saveCareer()}
function updDig(dt){const D=digOf();if(!D||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.dig))digMarks();const h=HL;if(!h||!h.alive)return;const d=Math.hypot(D.x-h.x,D.z-h.z),agl=h.y-terrH(h.x,h.z);
  if(D.ph!=='survey'&&d<3000&&!G.ents.some(e=>e.k==='digsite'))G.ents.push({k:'digsite',x:D.x,z:D.z,y:groundAt(D.x,D.z)});
  if(D.ph==='survey'&&d<300&&!h.onGround&&agl<220){if(digLight()&&d<160){D.ph='found';money(D.fee);addXP(25);radio('pilot','pilot.dig_found');radio('ops','ops.dig_found',{place:siteName(D.site),cr:nf(D.fee)});digMarks();saveCareer()}
    else if(!digLight())G.prompt={k:'ui.dig_light',age:0}}
  if(D.ph==='dig'&&D.loot&&!D.lootSp&&d<600){D.lootSp=1;for(let i=0;i<D.loot;i++){const a=rnd(0,TAU),e=infantry(D.x+Math.cos(a)*rnd(15,50),D.z+Math.sin(a)*rnd(15,50),'e',null);e.fac='salt';e.hunt=1;e.grp='dig';G.ents.push(e)}radio('pilot','pilot.dig_looters',{count:D.loot})}
  if(D.ph==='dig'&&D.lootSp&&!digAlive()){D.loot=0;D.lootSp=0;addRep('relief',1,true);if(FAC[SITE[D.site].own])addRep(SITE[D.site].own,1,true);radio('ops','ops.dig_safe');saveCareer()}}
function digAction(h){const D=digOf();if(!D||!G)return null;const s=SITE[D.site];
  if(D.ph==='found'&&!D.crew){if(!landedOK(h)||!atTown(h,D.site))return null;return{k:'act.dig_board',fn:()=>{if(freeSeats(h)<2){G.prompt={k:'ui.tour_seats',v:{count:2},age:0};return}D.crew=1;const H=holdOf();D.supp=Math.min(4,Math.floor((H.food||0)/2));H.food=(H.food||0)-D.supp*2;radio('pilot','pilot.dig_aboard');digMarks();saveCareer()}}}
  if(D.ph==='found'&&D.crew&&landedOK(h)&&Math.hypot(D.x-h.x,D.z-h.z)<70)return{k:'act.dig_set',fn:()=>{D.ph='dig';D.crew=0;D.day0=CAR.day;radio('pilot','pilot.dig_set');digMarks();saveCareer()}};
  if(D.ph==='pack'&&landedOK(h)&&Math.hypot(D.x-h.x,D.z-h.z)<70)return{k:'act.dig_pack',v:{count:D.finds},fn:()=>{if(freeSeats(h)<2){G.prompt={k:'ui.tour_seats',v:{count:2},age:0};return}D.ph='home';D.crew=1;if(G)G.ents=G.ents.filter(e=>e.k!=='digsite');radio('pilot','pilot.dig_packed',{count:D.finds});digMarks();saveCareer()}};
  return null}
// the finds: the town's museum pays fair and the town remembers it, the private collector pays double and the town remembers that too
function digSell(how){const D=digOf();const h=HL;if(!D||D.ph!=='home'||!h||!landedOK(h)||!atTown(h,D.site))return 0;const s=SITE[D.site],n=D.finds;
  const cr=n*(how==='coll'?360:180);money(cr);addXP(20+n*8);CAR.digN=(CAR.digN||0)+n;
  if(FAC[s.own])addRep(s.own,how==='coll'?-3:2+(n>=4?1:0),true);if(how==='coll')addRep('salt',1,true);
  logE(how==='coll'?'log.dig_coll':'log.dig_museum',{place:siteName(D.site),count:n,cr:nf(cr)});radio('pilot',how==='coll'?'pilot.dig_coll':'pilot.dig_museum',{cr:nf(cr)});digEnd('done');return cr}
function digDay(){const D=digOf();if(D){
    if(D.ph==='survey'||D.ph==='found'){if(CAR.day>D.due)digEnd('late');return}
    if(D.ph==='dig'){if(D.loot&&!D.lootSp){D.finds=Math.floor(D.finds/2);D.loot=0;radio('ops','ops.dig_robbed',{place:siteName(D.site)})}else if(D.loot){D.finds=Math.floor(D.finds/2);D.loot=0;D.lootSp=0;G&&(G.ents=G.ents.filter(e=>e.grp!=='dig'));radio('ops','ops.dig_robbed',{place:siteName(D.site)})}
      D.finds+=1+(D.supp>0?1:0)+(Math.random()<.3?1:0);if(D.supp>0)D.supp--;
      if(D.finds>0&&Math.random()<.25){D.loot=2+(Math.random()*3|0);D.lootSp=0;radio('ops','ops.dig_loot',{place:siteName(D.site)})}
      if(CAR.day-D.day0>=DIG_DAYS){D.ph='pack';D.loot=0;radio('ops','ops.dig_season',{count:D.finds});digMarks()}}
    saveCareer();return}
  if(CAR.digOff&&CAR.day>CAR.digOff.due)CAR.digOff=null;if(!CAR.digOff&&CAR.day>2&&Math.random()<.1)CAR.digOff=digMake()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='digsite')return d2(e,s);const D=digOf();if(!D)return;
  if(D.ph==='found'){for(let i=0;i<5;i++)drawMesh(MESH.crate,model(e.x+Math.cos(i*1.26)*10,e.y,e.z+Math.sin(i*1.26)*10,i,0,0,.5,.3,.5),[.75,.65,.4]);return}
  for(let i=0;i<4;i++)drawMesh(MESH.crate,model(e.x-6+i*4,e.y-.2,e.z,0,0,0,2.6,.3,3),[.35,.27,.18]);
  drawMesh(MESH.crate,model(e.x+9,e.y,e.z+7,.3,0,0,2.4,1.6,2.4),[.85,.82,.7]);drawMesh(MESH.crate,model(e.x+9,e.y+1.9,e.z+7,.3,0,Math.PI/4,1.8,.1,2.4),[.85,.82,.7]);
  for(let i=0;i<Math.min(6,D.finds);i++)drawMesh(MESH.crate,model(e.x-8+i*1.4,e.y,e.z-7,0,0,0,.5,.5,.5),[.55,.45,.3])}}
function digHTML(){const D=digOf(),o=CAR.digOff;if(!D&&!o)return'';let s=`<div class="item"><b>${th('dig.title')}</b>`+(CAR.digN?` ${chip(th('dig.finds_n',{count:CAR.digN}),'#e6d4a8')}`:'');
  if(D){const v={place:siteName(D.site),count:D.finds,cr:nf(D.fee),days:Math.max(0,DIG_DAYS-(CAR.day-D.day0))};s+=`<p>${th('dig.ph_'+D.ph+(D.ph==='found'&&D.crew?'_crew':''),v)}</p>`;
    if(D.ph==='dig'&&D.loot)s+=`<p class="small">${th('dig.loot')}</p>`;if(D.ph==='survey')s+=`<p class="small">${th('dig.how')}</p>`;
    if(D.ph==='home'&&HL&&landedOK(HL)&&atTown(HL,D.site))s+=B(th('dig.museum',{cr:nf(D.finds*180)}),()=>{digSell('mus');renderUI()},{k:'digm'})+B(th('dig.coll',{cr:nf(D.finds*360)}),()=>{digSell('coll');renderUI()},{k:'digc'})}
  else s+=`<p>${th('dig.offer',{place:siteName(o.site),cr:nf(o.fee)})}</p>`+B(th('dig.take'),()=>{digTake();renderUI()},{k:'digt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+digHTML()}
