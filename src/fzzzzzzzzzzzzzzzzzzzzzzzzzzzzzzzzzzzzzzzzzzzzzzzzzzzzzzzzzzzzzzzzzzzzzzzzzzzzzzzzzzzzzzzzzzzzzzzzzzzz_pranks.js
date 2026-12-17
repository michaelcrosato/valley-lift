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
