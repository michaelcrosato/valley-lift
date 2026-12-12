// ---------------------------------------------------------------- what the crew are fighting for: each has a dream, and you can help them reach it
const DREAMS=['farm','sea','revenge','fly','home','watch'];
function dreamOf(m){if(!m)return null;if(!m.drm){const k=pick(DREAMS);const d={k,p:0,done:0};
    if(k==='farm')d.need=6000;else if(k==='sea')d.need=10;else if(k==='revenge'){d.f=pick(FACS.filter(f=>f!=='relief'&&FAC[f]))||FACS[0];d.need=12}else if(k==='fly')d.need=600;else if(k==='home'){const s=pick(SITES.filter(x=>x.type==='town'));d.site=s?s.id:null;d.need=1}else d.need=1500;m.drm=d}return m.drm}
const dreamV=m=>{const d=dreamOf(m);return{name:mercName(m),fac:d.f?facName(d.f):'',place:d.site?siteName(d.site):'',cr:nf(d.need),n:Math.floor(d.p),of:d.need}};
function dreamDone(m){const d=dreamOf(m);if(d.done)return;d.done=1;m.mood=clamp(m.mood+25,0,100);m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.dream',v:{what:t('dream.k.'+d.k)}});moodAll(2);
  logE('log.dream_done',dreamV(m));radio('m:'+mercName(m),'crew.dream_'+d.k,dreamV(m));if(d.k==='fly')m.copilot=1;if(d.k==='home'&&d.site&&FAC[SITE[d.site].own])addRep(SITE[d.site].own,2,true);
  if(d.k==='farm')addDecision('dream_farm',dreamV(m),{id:m.id},['let','raise']);saveCareer()}
EVR.dream_farm=(o,d)=>{const m=CAR.crew.find(x=>x.id===d.id);if(!m)return;if(o==='let'){moodAll(4);logE('log.dream_farm_go',{name:mercName(m)});CAR.farms=CAR.farms||[];CAR.farms.push({name:mercName(m),day:CAR.day});dismiss(m.id)}else{m.wage=Math.round(m.wage*1.3/5)*5;m.mood=clamp(m.mood+10,0,100);logE('log.dream_farm_stay',{name:mercName(m)})}};
function dreamDay(){for(const m of CAR.crew){const d=dreamOf(m);if(d.done)continue;if(d.k==='farm'){d.p+=Math.round(m.wage*.25);if(d.p>=d.need)dreamDone(m)}}
  if(CAR.farms&&CAR.farms.length&&Math.random()<.15){const F=pick(CAR.farms);storeAdd('food',3);logE('log.dream_farm_gift',{name:F.name})}}
function dreamGift(m){const d=dreamOf(m);if(d.k!=='watch'||d.done)return'no';if(!canPay(d.need))return'cash';money(-d.need);d.p=d.need;dreamDone(m);return'ok'}
function updDream(dt){const h=HL;if(!h||!h.alive||!CAR||!h.mercs||!h.mercs.length)return;const fly=!h.onGround,over=terrH(h.x,h.z)<WATER-3;
  for(const m of h.mercs){const d=dreamOf(m);if(d.done){if(m.copilot&&fly&&CAR.pilot&&CAR.pilot.fat>0)CAR.pilot.fat=Math.max(0,CAR.pilot.fat-dt/24);continue}
    if(d.k==='sea'&&fly&&over){d.p+=dt;if(d.p>=d.need)dreamDone(m)}
    else if(d.k==='fly'&&fly){d.p+=dt;if(d.p>=d.need)dreamDone(m)}
    else if(d.k==='home'&&d.site&&landedOK(h)&&dist2(SITE[d.site],h)<320*320){d.p=1;dreamDone(m)}}}
{const he=hitEnt;hitEnt=function(e,n,me){const was=e.hp>0;he(e,n,me);if(me&&was&&e.hp<=0&&e.fac&&HL&&HL.mercs)for(const m of HL.mercs){const d=dreamOf(m);if(!d.done&&d.k==='revenge'&&d.f===e.fac){d.p++;if(d.p>=d.need)dreamDone(m)}}}}
function dreamHTML(){if(!CAR.crew.length)return'';let h=`<div class="item"><b>${th('dream.title')}</b>`;CAR.crew.forEach((m,i)=>{const d=dreamOf(m),v=dreamV(m);
  h+=`<p class="small">${d.done?chip(th('dream.done'),'#9effb0')+' ':''}${th('dream.d.'+d.k,v)}</p>`;if(!d.done&&d.k!=='home'&&d.k!=='watch')h+=barH(Math.min(1,d.p/d.need),'#ffd27a');
  if(!d.done&&d.k==='watch')h+=B(th('dream.gift',{cr:nf(d.need)}),()=>{if(dreamGift(m)==='cash')toast(t('dream.cash'));renderUI()},{k:'drmg'+i,off:!canPay(d.need)})});
  if(CAR.farms&&CAR.farms.length)h+=`<p class="small">${th('dream.farms',{names:CAR.farms.map(f=>f.name).join(', ')})}</p>`;return h+'</div>'}
{const pc=TAB.crew;TAB.crew=()=>pc()+dreamHTML()}
