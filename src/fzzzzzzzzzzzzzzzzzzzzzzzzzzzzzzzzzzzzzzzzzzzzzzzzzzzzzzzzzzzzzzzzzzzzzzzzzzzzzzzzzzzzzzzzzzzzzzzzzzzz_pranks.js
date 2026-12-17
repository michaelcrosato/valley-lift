// pranks: a joker aboard can't help it. Most of the crew laugh; a hothead takes a swing and a loner just sulks
const PQ_P=.3;
function pqTake(m){return m.quirk==='hothead'?-3:m.quirk==='loner'?-2:(m.quirk==='joker'||m.quirk==='storyteller'||m.quirk==='romantic')?2:1}
function pqDaily(roll,pick){if(!CAR)return null;const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');const j=live.find(m=>m.quirk==='joker');if(!j)return null;
  if((roll===undefined?Math.random():roll)>PQ_P)return null;const o=live.filter(m=>m!==j);if(!o.length)return null;const tg=o[(pick===undefined?Math.random():pick)*o.length|0];
  const d=pqTake(tg);tg.mood=clamp((tg.mood||0)+d,0,100);if(d>0){for(const m of live)if(m!==tg)m.mood=clamp((m.mood||0)+1,0,100)}else if(tg.quirk==='hothead')j.mood=clamp((j.mood||0)-2,0,100);
  CAR.pqLast={j:mercName(j),tg:mercName(tg),ok:d>0,day:CAR.day};radio('m:'+mercName(tg),d>0?'crew.pq_laugh':tg.quirk==='hothead'?'crew.pq_swing':'crew.pq_sulk',{name:mercName(j)});return{j,tg,d}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.pqD===CAR.day)return;if(CAR.pqD!==undefined)pqDaily();CAR.pqD=CAR.day}}
function pqHTML(){if(!CAR||!CAR.pqLast||CAR.day-CAR.pqLast.day>3)return'';const p=CAR.pqLast;return'<div class="stat">'+chip(t(p.ok?'pq.last_ok':'pq.last_bad',{j:p.j,tg:p.tg}),p.ok?'#8c8':'#c96')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+pqHTML()}
// loners don't forget. A few days after a prank they get even, and it is the crew's favourite story for a week
const PQ_EVEN_D=3;
{const pd=pqDaily;pqDaily=function(a,b){const r=pd(a,b);if(r&&r.tg.quirk==='loner'){r.tg.pqEven=CAR.day+PQ_EVEN_D;r.tg.pqOn=r.j.id}return r}}
function pqEven(){if(!CAR)return 0;let n=0;const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');
  for(const m of live){if(!m.pqEven||CAR.day<m.pqEven)continue;const j=live.find(o=>o.id===m.pqOn);delete m.pqEven;delete m.pqOn;if(!j)continue;
    j.mood=clamp((j.mood||0)-2,0,100);m.mood=clamp((m.mood||0)+3,0,100);for(const o of live)if(o!==m&&o!==j)o.mood=clamp((o.mood||0)+1,0,100);
    CAR.pqLast={j:mercName(m),tg:mercName(j),ok:true,day:CAR.day};radio('m:'+mercName(j),'crew.pq_even',{name:mercName(m)});n++}return n}
{const pd=pqDaily;pqDaily=function(a,b){pqEven();return pd(a,b)}}
// the pilot can ask the joker to ease off. Five quiet days; the joker sulks a little, the touchy ones are grateful
const PQ_HUSH=5;
function pqHush(){if(!CAR)return'none';const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');const j=live.find(m=>m.quirk==='joker');if(!j)return'none';
  if(CAR.pqHush&&CAR.day<CAR.pqHush)return'same';CAR.pqHush=CAR.day+PQ_HUSH;j.mood=clamp((j.mood||0)-3,0,100);
  for(const m of live)if(m.quirk==='hothead'||m.quirk==='loner')m.mood=clamp((m.mood||0)+1,0,100);
  radio('m:'+mercName(j),'crew.pq_hush',{});saveCareer&&saveCareer();return''}
{const pd=pqDaily;pqDaily=function(a,b){if(CAR&&CAR.pqHush&&CAR.day<CAR.pqHush){pqEven();return null}return pd(a,b)}}
{const ph=pqHTML;pqHTML=function(){const h=ph();if(!CAR)return h;const j=(CAR.crew||[]).find(m=>m&&m.st!=='dead'&&m.quirk==='joker');if(!j)return h;
  if(CAR.pqHush&&CAR.day<CAR.pqHush)return h+'<div class="stat">'+chip(t('pq.hushed',{count:CAR.pqHush-CAR.day}),'#aaa')+'</div>';
  return h+'<div class="stat">'+B(th('pq.hush'),()=>{if(pqHush())toast(t('pq.hush_none'),'bad');renderUI()},{k:'pqh'})+'</div>'}}
// now and then the joker goes for the pilot. The crew loves it, and the pilot has two days to get them back
const PQ_PILOT=.15,PQ_BACK=2;
function pqPilot(j){const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');for(const m of live)m.mood=clamp((m.mood||0)+1,0,100);j.loy=clamp((j.loy||0)+1,0,100);
  CAR.pqBack=CAR.day+PQ_BACK;CAR.pqBackJ=j.id;CAR.pqLast={j:mercName(j),tg:CAR.pilot&&CAR.pilot.name||'',ok:true,day:CAR.day};radio('ops','ops.pq_pilot',{name:mercName(j)});return{j,tg:null,d:1}}
function pqGetBack(){if(!CAR||!CAR.pqBack||CAR.day>CAR.pqBack)return'none';const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');const j=live.find(m=>m.id===CAR.pqBackJ);
  delete CAR.pqBack;delete CAR.pqBackJ;if(!j)return'none';j.mood=clamp((j.mood||0)+4,0,100);j.loy=clamp((j.loy||0)+1,0,100);for(const m of live)if(m!==j)m.mood=clamp((m.mood||0)+1,0,100);
  radio('m:'+mercName(j),'crew.pq_back',{});saveCareer&&saveCareer();return''}
{const pd=pqDaily;pqDaily=function(a,b,c){if(CAR&&!(CAR.pqHush&&CAR.day<CAR.pqHush)){const j=(CAR.crew||[]).find(m=>m&&m.st!=='dead'&&m.quirk==='joker');
  if(j&&(a===undefined?Math.random():a)<=PQ_P&&(c===undefined?(a===undefined?Math.random():1):c)<PQ_PILOT){pqEven();return pqPilot(j)}}return pd(a,b)}}
{const ph=pqHTML;pqHTML=function(){const h=ph();if(!CAR||!CAR.pqBack||CAR.day>CAR.pqBack)return h;
  return h+'<div class="stat">'+B(th('pq.back'),()=>{if(pqGetBack())toast(t('pq.back_none'),'bad');renderUI()},{k:'pqb'})+'</div>'}}
