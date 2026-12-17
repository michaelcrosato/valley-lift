// birthdays: every merc has a day in the season. Throw a party and it lifts the whole crew; forget it and they notice
const BD_YEAR=60,BD_PARTY=40;
function bdOf(m){if(m.bdDay===undefined)m.bdDay=(Math.random()*BD_YEAR)|0;return m.bdDay}
function bdToday(){if(!CAR)return[];const d=CAR.day%BD_YEAR;return(CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&bdOf(m)===d)}
// a cook aboard bakes the cake, which halves the cost
function bdCost(m){return(CAR.crew||[]).some(o=>o&&o!==m&&o.st!=='dead'&&o.quirk==='cook')?BD_PARTY/2:BD_PARTY}
function bdParty(id){if(!CAR)return'none';const m=bdToday().find(x=>x.id===id);if(!m)return'none';if(m.bdParty===CAR.day)return'done';const c=bdCost(m);if((CAR.cr||0)<c)return'cash';
  CAR.cr-=c;m.bdParty=CAR.day;m.mood=clamp((m.mood||0)+bdJoy(m)+(m.bdMile===CAR.day?4:0),0,100);for(const o of CAR.crew||[])if(o&&o!==m&&o.st!=='dead')o.mood=clamp((o.mood||0)+2,0,100);
  radio('m:'+mercName(m),m.quirk==='loner'?'crew.bd_party_loner':'crew.bd_party',{});saveCareer&&saveCareer();return''}
// at the end of the day: a birthday nobody marked stings
function bdDaily(prev){if(!CAR)return 0;const d=prev%BD_YEAR;let n=0;
  for(const m of CAR.crew||[]){if(!m||m.st==='dead'||bdOf(m)!==d)continue;if(m.bdParty===prev||m.quirk==='loner')continue;m.mood=clamp((m.mood||0)-3,0,100);n++;radio('m:'+mercName(m),'crew.bd_forgot',{})}
  for(const m of bdToday()){bdAge(m);radio('ops',m.bdMile===CAR.day?'ops.bd_mile':'ops.bd_today',{name:mercName(m),n:m.age});bdPartner(m)}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bdD===CAR.day)return;if(CAR.bdD!==undefined)bdDaily(CAR.bdD);CAR.bdD=CAR.day}}
function bdHTML(){if(!CAR)return'';const b=bdToday();if(!b.length)return'';
  return b.map(m=>'<div class="stat">'+chip(t('bd.today',{name:mercName(m)}),'#d8a')+' '+(m.bdParty===CAR.day?chip(t('bd.done'),'#8c8'):B(th('bd.party',{cr:t('ui.cr',{cr:nf(bdCost(m))})}),()=>{const e=bdParty(m.id);if(e)toast(t(e==='cash'?'bd.poor':'bd.none'),'bad');renderUI()},{k:'bdp'+m.id}))+'</div>').join('')}
{const cr=TAB.crew;TAB.crew=()=>cr()+bdHTML()}
// a partner in the crew always remembers
function bdPartner(m){const p=m&&m.partner&&(CAR.crew||[]).find(o=>o&&o.id===m.partner&&o.st!=='dead');if(!p||m.bdGift===CAR.day)return false;m.bdGift=CAR.day;m.mood=clamp((m.mood||0)+2,0,100);radio('m:'+mercName(p),'crew.bd_partner',{name:mercName(m)});return true}
// how a merc takes a party depends on who they are: loners would rather you hadn't, and don't mind being forgotten; jokers and romantics love it
function bdJoy(m){return m.quirk==='loner'?2:(m.quirk==='joker'||m.quirk==='romantic')?10:8}
// a birthday adds a year. A round number (30, 40, 50) weighs on them, and a party then means more
function bdAge(m){if(!m||m.bdAged===CAR.day)return false;m.bdAged=CAR.day;m.age=(m.age||25)+1;if(m.age%10===0){m.bdMile=CAR.day;m.mood=clamp((m.mood||0)-2,0,100)}return true}
// the pilot has a birthday too. A happy, loyal crew remembers and chips in; an unhappy one lets it pass
const BD_GIFT=10;
function bdPilotDay(){if(CAR.bdPilot===undefined)CAR.bdPilot=(Math.random()*BD_YEAR)|0;return CAR.bdPilot}
function bdPilot(){if(!CAR||CAR.day%BD_YEAR!==bdPilotDay()||CAR.bdPilotSeen===CAR.day)return null;CAR.bdPilotSeen=CAR.day;
  const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');if(!live.length)return null;const avg=k=>live.reduce((a,m)=>a+(m[k]||0),0)/live.length;
  if(avg('mood')>=55&&avg('loy')>=50){const g=BD_GIFT*live.length;money(g);moodAll(2);radio('m:'+mercName(live[0]),'crew.bd_pilot',{});return g}
  radio('pilot','pilot.bd_alone',{});return 0}
{const bd=bdDaily;bdDaily=function(prev){const r=bd(prev);bdPilot();return r}}
{const bh=bdHTML;bdHTML=function(){const h=bh();if(!CAR)return h;const d=bdPilotDay(),n=(d-CAR.day%BD_YEAR+BD_YEAR)%BD_YEAR;return h+'<div class="stat">'+chip(n?t('bd.pilot_in',{count:n}):t('bd.pilot_now'),'#d8a')+'</div>'}}
