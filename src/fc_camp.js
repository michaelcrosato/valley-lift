// ---------------------------------------------------------------- evenings at camp, and a stray animal that adopts you
const EVE=['cards','feast','drill','stories','music','rest'];const PETS=['dog','goat','cat','crow'];const PET_N=12,STORY_N=8;
const homeCrew=()=>CAR.crew.filter(m=>m.st!=='dead'&&!m.away);
const eveCost=k=>k==='feast'?50*Math.max(1,homeCrew().length):k==='cards'?100+CAR.pilot.lvl*20:0;
function doEvening(k){if(!CAR||CAR.eve===CAR.day)return'done';const L=homeCrew();if(!L.length&&k!=='cards')return'nobody';const c=eveCost(k);if(k==='feast'&&!canPay(c))return'cr';
  CAR.eve=CAR.day;const pb=CAR.pet?2:0;let v={};
  if(k==='cards'){const stake=c;if(Math.random()<.45){money(stake);v.res=t('camp.won',{cr:nf(stake)})}else{money(-Math.min(CAR.cr,stake));v.res=t('camp.lost',{cr:nf(stake)})}
    for(const m of L)m.mood=clamp(m.mood+(m.trait==='greedy'||m.quirk==='gambler'?6:2)+pb,0,100);
    if(L.length>1&&Math.random()<.25){const a=pick(L),b=pick(L.filter(x=>x!==a));a.rel[b.id]=clamp((a.rel[b.id]||0)-12,-100,100);b.rel[a.id]=clamp((b.rel[a.id]||0)-12,-100,100);v.res+=' '+t('camp.cards_fight',{a:mercName(a),b:mercName(b)})}}
  else if(k==='feast'){money(-c);moodAll(8+pb,L);bond(L,3)}
  else if(k==='drill'){for(const m of L){mercXP(m,40);m.fat=clamp((m.fat||0)+15,0,100)}moodAll(-2+pb,L)}
  else if(k==='stories'){bond(L,6);moodAll(pb,L);const m=pick(L);v.res=t('camp.story.'+(Math.random()*STORY_N|0),{name:mercName(m)})}
  else if(k==='music'){moodAll(4+pb,L)}
  else{for(const m of L)m.fat=clamp((m.fat||0)-30,0,100);moodAll(pb,L)}
  CAR.eveLast={k,res:v.res||''};logE('log.camp.'+k,{res:v.res||''});saveCareer();return''}
const petName=()=>CAR.pet?t('pet.n.'+CAR.pet.nm):'';
function petOffer(s){CAR.petOff=CAR.petOff||{};let o=CAR.petOff[s.id];if(!o||o.day!==CAR.day){o={day:CAR.day,k:Math.random()<.35?pick(PETS):null,nm:Math.random()*PET_N|0};CAR.petOff[s.id]=o}return CAR.pet?null:o.k?o:null}
function adoptPet(s){const o=petOffer(s);if(!o)return false;CAR.pet={k:o.k,nm:o.nm,day:CAR.day};o.k=null;moodAll(5);logE('log.pet_adopt',{pet:t('pet.k.'+CAR.pet.k),name:petName()});radio('ops','ops.pet');saveCareer();return true}
function petDay(){if(!CAR||!CAR.pet)return;moodAll(1,homeCrew());if(Math.random()<.12){const i=Math.random()*4|0;if(i===3)money(Math.round(rnd(40,160)/10)*10);logE('log.pet.'+CAR.pet.k+'.'+i,{name:petName()})}}
function campHTML(){if(!CAR)return'';const done=CAR.eve===CAR.day,L=homeCrew();let h=`<h3>${th('camp.title')}</h3><p class="small dim">${th(done?'camp.done':'camp.note',{count:L.length})}</p>`;
  if(CAR.pet)h+=`<div class="tags">${chip(th('pet.has',{pet:t('pet.k.'+CAR.pet.k),name:petName()}),'#ffd35a')}</div>`;
  if(done&&CAR.eveLast)h+=`<p class="small">${th('camp.last.'+CAR.eveLast.k)} ${esc(CAR.eveLast.res||'')}</p>`;
  h+='<div class="grid2">'+EVE.map(k=>{const c=eveCost(k);return`<div class="item"><b>${th('camp.k.'+k)}</b><p class="small dim">${th('camp.d.'+k,{cr:nf(c)})}</p>${B(th('camp.go'),()=>{const r=doEvening(k);if(r==='cr')toast(t('ui.need_cr',{cr:nf(c)}),'bad');renderUI()},{off:done||(k==='feast'&&!canPay(c))||(!L.length&&k!=='cards'),k:'eve'+k})}</div>`}).join('')+'</div>';return h}
function petHTML(s){const o=petOffer(s);if(!o)return'';return`<h3>${th('pet.title')}</h3><p class="small">${th('pet.offer.'+o.k)}</p>`+B(th('pet.take',{name:t('pet.n.'+o.nm)}),()=>{adoptPet(s);renderUI()},{cls:'primary',k:'petadopt'})}
{const bb=TAB.base;TAB.base=()=>bb()+campHTML()}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+petHTML(SITE[G.market.site])}}
