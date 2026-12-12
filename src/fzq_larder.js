// ---------------------------------------------------------------- the stores: food and medicine spoil, rats move in, and someone may be skimming the books
BLD.larder={max:3,cost:[0,1500,4000,9000],time:[0,40,80,130]};BLD_ORDER.push('larder');
const LARDK=[1,.5,.25,.1];
function spoilRate(g){const lv=LARDK[Math.min(3,bldLv('larder'))];if(g==='food'){const s=seasonOf();return .06*lv*(s==='summer'?1.6:s==='winter'?.4:1)}if(g==='meds')return .02*lv;return 0}
function storeDay(){const S=CAR.store=CAR.store||{};let lost={};
  for(const g of['food','meds']){const n=S[g]||0;if(!n)continue;const x=Math.floor(n*spoilRate(g)+Math.random());if(x>0){S[g]=n-Math.min(n,x);lost[g]=Math.min(n,x)}}
  const pet=CAR.pet&&CAR.pet.k;let r=CAR.rats||0;r+=(S.food||0)>8?5+Math.min(8,(S.food||0)/20):-3;r-=bldLv('larder')*2;if(pet==="cat")r-=20;else if(pet==='dog')r-=5;r=clamp(r,0,100);CAR.rats=r;
  const eat=Math.min(S.food||0,Math.floor(r/12));if(eat>0){S.food-=eat;lost.rats=eat}
  if(lost.food||lost.meds||lost.rats)logE('log.store_lost',{food:lost.food||0,meds:lost.meds||0,rats:lost.rats||0});
  if(r>=60){moodAll(-1);if(!CAR.ratSaid||CAR.day-CAR.ratSaid>3){CAR.ratSaid=CAR.day;radio('ops','ops.rats')}}
  if(r>=70&&Math.random()<.2){const ok=CAR.crew.filter(m=>m.st==='ok');if(ok.length){const m=pick(ok);m.st='hurt';m.hp=Math.min(m.hp,60);m.hurtT=0;logE('log.rat_sick',{name:mercName(m)})}}
  if(r>=85)addDecision('rats',{},{day:CAR.day},['burn','live']);
  thiefDay()}
EVR.rats=(o)=>{if(o==='burn'){const S=CAR.store||{};const f=Math.ceil((S.food||0)*.3);S.food=(S.food||0)-f;CAR.rats=10;logE('log.rats_burn',{n:f})}};
function ratTrap(){if(partsN()<1)return'parts';storeTake('parts',1);CAR.rats=Math.max(0,(CAR.rats||0)-35);logE('log.rat_trap');saveCareer();return'ok'}
function thiefDay(){const cands=CAR.crew.filter(m=>m.trait==='greedy'&&m.mood<35&&!(m.reformed>CAR.day));if(!cands.length||Math.random()>.25)return;const m=pick(cands);
  const take=Math.min(800,Math.round(CAR.cr*rnd(.03,.08)));if(take<20)return;CAR.cr-=take;CAR.skim=CAR.skim||{n:0,cr:0,who:{}};CAR.skim.n++;CAR.skim.cr+=take;CAR.skim.who[m.id]=(CAR.skim.who[m.id]||0)+take;
  if(CAR.skim.n>=2&&!CAR.dec.some(d=>d.k==='ledger'))addDecision('ledger',{cr:nf(CAR.skim.cr)},{n:CAR.skim.n},['search','ignore'])}
EVR.ledger=(o)=>{const K=CAR.skim;if(!K)return;if(o!=='search'){K.n=0;return}let best=null,bv=0;for(const id in K.who){const m=CAR.crew.find(x=>String(x.id)===id);if(m&&K.who[id]>bv){bv=K.who[id];best=m}}
  if(!best||Math.random()<.3){logE('log.ledger_none');K.n=0;return}addDecision('thief',{name:mercName(best),cr:nf(bv)},{id:best.id,cr:bv},['dock','fire','forgive'])};
EVR.thief=(o,d)=>{const m=crewById(d.id);CAR.skim={n:0,cr:0,who:{}};if(!m)return;if(o==='dock'){money(Math.round(d.cr/2));m.mood=clamp(m.mood-20,0,100);m.reformed=CAR.day+20;m.hist.push({d:CAR.day,k:'hist.docked'});logE('log.thief_dock',{name:mercName(m)})}
  else if(o==='fire'){money(d.cr);dismiss(m.id);moodAll(2);logE('log.thief_fire',{name:mercName(m)})}
  else{m.mood=clamp(m.mood+12,0,100);m.reformed=CAR.day+12;moodAll(-2);logE('log.thief_forgive',{name:mercName(m)})}};
function storesHTML(){const S=CAR.store||{},r=CAR.rats||0;let h=`<div class="item"><b>${th('stores.title')}</b> ${chip(th('stores.food',{count:S.food||0}),'#ffd27a')} ${chip(th('stores.meds',{count:S.meds||0}),'#9effb0')}`;
  h+=`<p class="small">${th('stores.spoil',{food:Math.round(spoilRate('food')*100),meds:Math.round(spoilRate('meds')*100)})}</p>`;
  h+=`<p class="small">${th(r>=60?'stores.rats_bad':r>=25?'stores.rats_some':'stores.rats_none')}</p>${barH(r/100,r>=60?'#ff7a6a':'#ffd27a')}`;
  if(CAR.pet&&CAR.pet.k==='cat')h+=`<p class="small">${th('stores.cat')}</p>`;
  if(r>=10)h+=B(th('stores.trap'),()=>{const x=ratTrap();if(x!=='ok')toast(t('stores.need_parts'));renderUI()},{k:'rattr',off:partsN()<1});
  if(!bldLv('larder'))h+=`<p class="small">${th('stores.hint')}</p>`;return h+'</div>'}
{const pb=TAB.base;TAB.base=()=>pb()+storesHTML()}
