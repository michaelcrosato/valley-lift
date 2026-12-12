// ---------------------------------------------------------------- your own radio station: carry a transmitter up a peak, keep its batteries charged, and choose what the valley hears
const RD_KIT=2500,RD_SVC=150,RD_BAT=6;
const rdOf=()=>{if(!CAR)return{};return CAR.rd||(CAR.rd={kit:0,mast:null,prog:'music',f:null,days:0,raids:0,lost:0})};
const rdR=M=>Math.round(900+M.y*10);
const rdOn=()=>{const M=rdOf().mast;return !!(M&&M.bat>0&&M.hp>0&&rdOf().prog!=='off')};
function rdTowns(){const M=rdOf().mast;if(!M)return[];const R=rdR(M);return SITES.filter(s=>s.type==='town'&&Math.hypot(s.x-M.x,s.z-M.z)<R)}
function rdMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rd);const M=rdOf().mast;if(M)G.marks.push({x:M.x,z:M.z,k:M.raid?'mark.radio_raid':'mark.radio',rd:1})}
function rdSiteOK(h){const y=terrH(h.x,h.z);if(y<90)return 'low';if(SITES.some(s=>Math.hypot(s.x-h.x,s.z-h.z)<(s.ro||200)+250))return 'near';return 'ok'}
function rdBuild(h){const R=rdOf();h.rdKit=0;R.mast={x:h.x,z:h.z,y:Math.round(terrH(h.x,h.z)),bat:RD_BAT,hp:100,day:CAR.day,raid:null};rdMarks();radio('pilot','pilot.rd_built',{n:rdR(R.mast)});logE('log.rd_built');addXP(40);saveCareer()}
function rdAction(h){if(!CAR||!G||!landedOK(h))return null;const R=rdOf(),M=R.mast;
  if(!M&&R.kit&&!h.rdKit&&where()==='base')return{k:'act.rd_load',fn:()=>{R.kit=0;h.rdKit=1;radio('pilot','pilot.rd_loaded');saveCareer()}};
  if(!M&&h.rdKit){const ok=rdSiteOK(h);if(ok!=='ok')return null;return{k:'act.rd_build',fn:()=>rdBuild(h)}}
  if(M&&Math.hypot(M.x-h.x,M.z-h.z)<30&&(M.bat<RD_BAT||M.hp<100)){if(M.raid&&M.raid.spawned&&!M.raid.clear)return null;
    return{k:'act.rd_service',v:{cr:nf(RD_SVC)},fn:()=>{if(!canPay(RD_SVC)){G.prompt={k:'ui.rd_cash',age:0};return}money(-RD_SVC);M.bat=RD_BAT;M.hp=100;radio('pilot','pilot.rd_serviced');saveCareer()}}}
  return null}
function rdRaidEnd(won){const M=rdOf().mast;if(!M||!M.raid)return;const f=M.raid.f;M.raid=null;if(G)G.ents=G.ents.filter(e=>e.grp!=='rd');rdMarks();
  if(won){rdOf().raids++;addXP(50);deed('honor',1);radio('pilot','pilot.rd_saved');logE('log.rd_saved',{fac:facName(f)})}saveCareer()}
function rdLose(){const R=rdOf(),M=R.mast;if(!M)return;const f=M.raid&&M.raid.f;R.mast=null;R.lost++;if(G)G.ents=G.ents.filter(e=>e.grp!=='rd');rdMarks();radio('ops','ops.rd_lost');logE('log.rd_lost',{fac:f?facName(f):'?'});saveCareer()}
function rdDay(){const R=rdOf(),M=R.mast;if(!M)return;
  if(M.raid){M.hp-=35;if(M.hp<=0){rdLose();return}}
  if(!rdOn()){if(M.bat<=0&&!M.flat){M.flat=1;radio('ops','ops.rd_flat')}return}M.flat=0;M.bat--;R.days++;const T=rdTowns();
  if(R.prog==='music'){moodAll(1);for(const s of T){const W=s.own==='you'&&typeof tw==='function'?tw(s):null;if(W)W.unrest=clamp(W.unrest-2,0,100)}}
  else if(R.prog==='news'&&R.f&&FAC[R.f]){addRep(R.f,2,true);const others=[...new Set(T.map(s=>s.own).filter(o=>FAC[o]&&o!==R.f&&o!=='relief'))];
    if(others.length&&!M.raid&&Math.random()<.1+.04*others.length){const f=pick(others);M.raid={f,spawned:false};radio('ops','ops.rd_raid',{fac:facName(f)});rdMarks()}}
  else if(R.prog==='ads'){const cr=60*T.length;if(cr){money(cr);R.ads=(R.ads||0)+cr}}
  if(M.bat===1)radio('ops','ops.rd_low')}
function updRadio(dt){const M=rdOf().mast;if(!G||!CAR||!M)return;if(!G.marks||!G.marks.some(k=>k.rd))rdMarks();
  if(rdOn()){G.rdBl=(G.rdBl||0)-dt;if(G.rdBl<=0){G.rdBl=1.2;emit(M.x,M.y+24,M.z,0,0,0,.35,3,3,1,.15,.1,0,0,0)}}
  const h=HL,Rd=M.raid;if(!Rd||!h||!h.alive)return;
  if(!Rd.spawned&&Math.hypot(M.x-h.x,M.z-h.z)<800){Rd.spawned=true;radio('pilot','pilot.rd_raiders');const n=3+(Math.random()*3|0);for(let i=0;i<n;i++){const a=rnd(0,TAU),e=infantry(M.x+Math.cos(a)*rnd(30,80),M.z+Math.sin(a)*rnd(30,80),'e',null);e.fac=Rd.f;e.hunt=1;e.grp='rd';G.ents.push(e)}}
  else if(Rd.spawned&&!G.ents.some(e=>e.grp==='rd'&&e.hp>0&&!e.surr&&!e.dead))rdRaidEnd(true)}
const RD_PROG=['music','news','ads','off'];
function rdHTML(){const R=rdOf(),M=R.mast;let s=`<div class="item"><b>${th('rd.title')}</b>`+(R.days?` ${chip(th('rd.days',{count:R.days}),'#9fd8ff')}`:'');
  if(!M){s+=`<p class="small">${th('rd.what')}</p>`;if(HL&&HL.rdKit)s+=`<p class="small">${th('rd.carrying')}</p>`;else if(R.kit)s+=`<p class="small">${th('rd.kit_base')}</p>`;
    else s+=B(th('rd.buy',{cr:nf(RD_KIT)}),()=>{if(!canPay(RD_KIT))return toast(t('sky.cash'));money(-RD_KIT);R.kit=1;logE('log.rd_kit');saveCareer();renderUI()},{k:'rdkit',off:!canPay(RD_KIT)});
    if(R.lost)s+=`<p class="small">${th('rd.lost',{count:R.lost})}</p>`;return s+'</div>'}
  const T=rdTowns();s+=`<p class="small">${th('rd.reach',{n:nf(rdR(M)),count:T.length})}</p>`;
  s+=`<p class="small">${th('rd.bat',{count:Math.max(0,M.bat)})}</p>`+barH(Math.max(0,M.bat)/RD_BAT,M.bat<=1?'#ffd27a':'#9fd8ff');if(M.hp<100)s+=`<p class="small">${th('rd.hp',{n:Math.max(0,Math.round(M.hp))})}</p>`+barH(Math.max(0,M.hp)/100,'#ff8a7a');
  if(M.raid)s+=`<p class="warn small">${th('rd.raid',{fac:facName(M.raid.f)})}</p>`;
  s+=`<p class="small">${th('rd.prog_'+R.prog,{fac:R.f&&FAC[R.f]?facName(R.f):''})}</p><div class="row">`;
  for(const p of RD_PROG)s+=B(th('rd.p_'+p),()=>{R.prog=p;if(p==='news'&&!(R.f&&FAC[R.f]))R.f=FACS.find(f=>FAC[f]&&!hostileTo(f))||FACS[0];saveCareer();renderUI()},{k:'rdp'+p,cls:R.prog===p?'primary':''});
  if(R.prog==='news')s+=B(th('rd.side',{fac:facName(R.f)}),()=>{const L=FACS.filter(f=>FAC[f]);R.f=L[(L.indexOf(R.f)+1)%L.length];saveCareer();renderUI()},{k:'rdf'});
  s+='</div>';if(R.ads)s+=`<p class="small">${th('rd.ads_total',{cr:nf(R.ads)})}</p>`;if(R.raids)s+=`<p class="small">${th('rd.raids',{count:R.raids})}</p>`;return s+'</div>'}
{const pb=TAB.base;TAB.base=()=>pb()+rdHTML()}
