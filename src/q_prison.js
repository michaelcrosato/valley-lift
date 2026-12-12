// ---------------------------------------------------------------- prisoners: wounded enemies who give up, and what you do with them
const cellCap=()=>2+bldLv('bunk')*2;
const prisName=p=>tn(p.n1)+' '+tn(p.n2);
// some enemy soldiers drop their rifle instead of dying
function maybeSurrender(e){if(e.k!=='inf'||!e.fac||!FAC[e.fac]||e.fac==='you'||e.fac==='relief')return;if(Math.random()>.2+nmSurr())return;
  e.surr={n1:pick(NAMES1),n2:pick(NAMES2),lvl:Math.max(1,CAR.pilot.lvl-1+(Math.random()*3|0))};
  if(!(G.surrT>0)){G.surrT=40;radio('ops','ops.surrender',{fac:facName(e.fac)})}}
function surrNear(h){return G.ents.find(e=>e.surr&&!e.taken&&e.hp<=0&&Math.hypot(e.x-h.x,e.z-h.z)<55)}
function prisAction(h){if(!landedOK(h))return null;const e=surrNear(h);if(!e)return null;
  return{k:'act.capture',v:{name:tn(e.surr.n1)+' '+tn(e.surr.n2)},fn:()=>{h.pris=h.pris||[];const free=h.S.seats-paxN(h)-h.crates*CRATE_SEATS-h.pris.length;
    if(free<1){G.prompt={k:'ui.no_seats',age:0};return}e.taken=1;e.gone=1;h.pris.push({id:uid(),n1:e.surr.n1,n2:e.surr.n2,lvl:e.surr.lvl,f:e.fac,day:CAR.day,mood:45});
    SFX.board&&SFX.board();radio('ops','ops.captured',{name:tn(e.surr.n1)+' '+tn(e.surr.n2),fac:facName(e.fac)})}}}
// carried prisoners go to the cells when you land at the base
function updPrison(dt){if(!CAR||!HL||!G)return;G.surrT=(G.surrT||0)-dt;
  if(G.marks&&G.marks.length)G.marks=G.marks.filter(k=>Math.hypot(k.x-HL.x,k.z-HL.z)>60);const h=HL;if(G.prisHL!==h){const o=G.prisHL;if(o&&!o.alive&&o.pris&&o.pris.length){logE('log.pris_lost',{count:o.pris.length});o.pris=[]}G.prisHL=h}
  if(!h.pris||!h.pris.length||!landedAtBase())return;CAR.pris=CAR.pris||[];let n=0;
  for(const p of h.pris.splice(0)){if(CAR.pris.length>=cellCap()){addRep(p.f,3,true);ldrMem(p.f,'mem.released');continue}CAR.pris.push(p);n++;ldrMem(p.f,'mem.taken',{name:prisName(p)})}
  if(n)radio('ops','ops.pris_in',{count:n});else radio('ops','ops.cells_full')}
// once a day: prisoners eat, sulk, and sometimes slip away; their side may come for them
function prisonDay(){const L=CAR.pris||[];if(!L.length)return;const guards=atPost('guard').length;
  for(const p of L.slice()){if(!storeTake('food',1))p.mood=clamp(p.mood-15,0,100);else p.mood=clamp(p.mood+2,0,100);ldrOp(p.f,-1.5);
    if(Math.random()<Math.max(.01,.09-guards*.03)+(p.mood<15?.1:0)){CAR.pris=CAR.pris.filter(x=>x!==p);ldrMem(p.f,'mem.escaped',{name:prisName(p)});logE('log.pris_escaped',{name:prisName(p),fac:facName(p.f)});radio('ops','ops.pris_escaped',{name:prisName(p)})}}
  const old=(CAR.pris||[]).find(p=>CAR.day-p.day>=3&&ldr(p.f).op<0);if(old&&Math.random()<.15){radio('ldr:'+old.f,'ldr.rescue',{name:prisName(old)});startRaid(old.f)}}
function dropPris(p){CAR.pris=(CAR.pris||[]).filter(x=>x!==p);if(UI.pris===p.id)UI.pris=null}
const ransomCr=p=>Math.round((500+p.lvl*180)*(p.f==='corv'?1.4:p.f==='salt'?1.2:1)/50)*50;
function buyerFor(p){const c=FACS.filter(f=>f!==p.f&&f!=='relief'&&!hostileTo(f)&&rel(p.f,f)<-.2).sort((a,b)=>rel(p.f,a)-rel(p.f,b));return c[0]||null}
const PRIS_ACT={
  ransom:p=>{if(hostileTo(p.f)){toast(t('ui.pris_no_deal',{fac:facName(p.f)}),'bad');return}const cr=ransomCr(p);money(cr);addRep(p.f,3);ldrMem(p.f,'mem.ransom',{name:prisName(p),cr:nf(cr)});logE('log.pris_ransom',{name:prisName(p),cr:nf(cr)});deed('greed',1);dropPris(p)},
  hand:p=>{const b=buyerFor(p);if(!b)return;const cr=Math.round((300+p.lvl*90)/50)*50;money(cr);addRep(b,6);addRep(p.f,-8);addRep('relief',-2,true);ldrMem(p.f,'mem.handed',{name:prisName(p),fac:facName(b)});ldrMem(b,'mem.got_pris',{name:prisName(p)});
    logE('log.pris_handed',{name:prisName(p),fac:facName(b)});deed('ruth',2);radio('ldr:'+b,'ldr.got_pris');dropPris(p)},
  ask:p=>{p.asked=1;p.mood=clamp(p.mood-10,0,100);const r=Math.random();
    if(r<.45){const s=pick(ownSites(p.f))||pick(SITES.filter(s=>s.type!=='base'));const spot=s&&landSpot(s.x,s.z,rnd(350,700));if(spot){dropLoot(spot.x,spot.z,{r:Math.max(2,rollRarity(1))});G.marks=(G.marks||[]).concat([{x:spot.x,z:spot.z,k:'mark.stash'}]);radio('ops','ops.intel_stash',{name:prisName(p),place:siteName(s.id)});return}}
    if(r<.75&&CAR.plan&&(CAR.plan.att===p.f||CAR.plan.def===p.f)){radio('ops','ops.intel_war',{name:prisName(p),att:facName(CAR.plan.att),site:siteName(CAR.plan.site)});return}
    if(r<.9&&p.f==='corv'){startWev('payroll');radio('ops','ops.intel_payroll',{name:prisName(p)});return}
    radio('ops','ops.intel_none',{name:prisName(p)})},
  turn:p=>{p.tried=1;const ch=.25+(p.mood-50)/200+(rep(p.f)<-30?.15:0);if(Math.random()>ch){p.mood=clamp(p.mood-5,0,100);radio('ops','ops.turn_no',{name:prisName(p)});return}
    const m=genMerc();m.n1=p.n1;m.n2=p.n2;m.lvl=p.lvl;m.fee=0;m.wage=Math.round(m.wage*.8/5)*5;m.hist.push({d:CAR.day,k:'hist.turned',v:{fac:facName(p.f)}});
    if(CAR.crew.length<crewCap()){CAR.crew.push(m);m.assign='base'}else (CAR.cands=CAR.cands||[]).unshift(m);ldrMem(p.f,'mem.turned',{name:prisName(p)});ldrOp(p.f,-6);
    radio('ops','ops.turn_yes',{name:prisName(p)});logE('log.pris_turned',{name:prisName(p)});dropPris(p)},
  free:p=>{addRep(p.f,5);addRep('relief',2,true);ldrMem(p.f,'mem.released',{name:prisName(p)});ldrOp(p.f,6);logE('log.pris_freed',{name:prisName(p)});deed('mercy',2);dropPris(p)}};
function prisDo(id,k){const p=(CAR.pris||[]).find(x=>x.id===id);if(!p||!PRIS_ACT[k])return;PRIS_ACT[k](p);saveCareer()}
// the cells on the Base tab: a short list, and the choices for the one you pick
function prisHTML(){const L=CAR.pris||[];if(!L.length)return'';const sel=L.find(p=>p.id===UI.pris);
  let h=`<div class="item"><div class="tags"><b class="big">${th('m.cells')}</b>${chip(th('m.cells_n',{n:L.length,cap:cellCap()}))}</div>`;
  for(const p of L){const on=sel===p;h+=`<div class="row">${chip(esc(facName(p.f)),FAC[p.f].col,'small')}<span>${esc(prisName(p))}</span><span class="small dim">${th('m.pris_days',{count:CAR.day-p.day})}</span>${B(th(on?'m.pris_close':'m.pris_pick'),()=>{UI.pris=on?null:p.id;renderUI()},{k:'pr'+p.id,cls:on?'on':''})}</div>`;
    if(on){const b=buyerFor(p);h+=`<div class="row">${B(th('m.pris_ransom',{cr:nf(ransomCr(p))}),()=>{prisDo(p.id,'ransom');renderUI()},{k:'prr',off:hostileTo(p.f)})}${b?B(th('m.pris_hand',{fac:facName(b)}),()=>{prisDo(p.id,'hand');renderUI()},{k:'prh'}):''}${p.asked?'':B(th('m.pris_ask'),()=>{prisDo(p.id,'ask');renderUI()},{k:'pra'})}${p.tried?'':B(th('m.pris_turn'),()=>{prisDo(p.id,'turn');renderUI()},{k:'prt'})}${B(th('m.pris_free'),()=>{prisDo(p.id,'free');renderUI()},{k:'prf'})}</div>`}}
  return h+'</div>'}
