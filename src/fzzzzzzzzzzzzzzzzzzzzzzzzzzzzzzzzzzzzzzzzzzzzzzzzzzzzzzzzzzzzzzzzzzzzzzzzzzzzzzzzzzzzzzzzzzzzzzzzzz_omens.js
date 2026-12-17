// omens: some crew are superstitious. Every thirteenth day is unlucky to them; they fly tense and shoot worse unless you humour them with a small ritual
const OM_P=.35,OM_EVERY=13;
function omIs(m){if(m.omSup===undefined)m.omSup=Math.random()<OM_P;return!!m.omSup}
function omBad(){return!!CAR&&CAR.day%OM_EVERY===0}
function omUneasy(m){return omBad()&&m&&m.st!=='dead'&&omIs(m)&&!m.omCharm&&CAR.omRite!==CAR.day}
function omDaily(){if(!omBad())return 0;let n=0;for(const m of CAR.crew||[]){if(!m||m.st==='dead'||!omIs(m))continue;m.mood=clamp((m.mood||0)-(m.omCharm?1:2),0,100);n++}
  if(n)radio('ops','ops.om_day',{count:n});return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.omD===CAR.day)return;if(CAR.omD!==undefined)omDaily();CAR.omD=CAR.day}}
{const la=lifeAcc;lifeAcc=function(m){const a=la(m);return omUneasy(m)?a*.95:a}}
function omRite(){if(!omBad())return'none';if(CAR.omRite===CAR.day)return'done';CAR.omRite=CAR.day;
  for(const m of CAR.crew||[])if(m&&m.st!=='dead'&&omIs(m))m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.om_rite',{});return''}
function omHTML(){if(!CAR||!omBad())return'';const n=(CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&omIs(m)).length;if(!n)return'';
  return'<div class="stat">'+chip(t('om.day',{count:n}),'#a8c')+' '+(CAR.omRite===CAR.day?chip(t('om.done'),'#8c8'):B(th('om.rite'),()=>{omRite();renderUI()},{k:'omrite'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+omHTML()}
// a lucky charm steadies a superstitious merc: no shaky aim on unlucky days, and only half the worry
const OM_CHARM=15;
function omCharm(id){if(!CAR)return'none';const m=(CAR.crew||[]).find(x=>x&&x.id===id&&x.st!=='dead');if(!m||!omIs(m))return'none';if(m.omCharm)return'done';if((CAR.cr||0)<OM_CHARM)return'cash';
  CAR.cr-=OM_CHARM;m.omCharm=true;m.mood=clamp((m.mood||0)+2,0,100);radio('m:'+mercName(m),'crew.om_charm',{});saveCareer&&saveCareer();return''}
function omCharmHTML(){if(!CAR)return'';const l=(CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&omIs(m));if(!l.length)return'';
  return'<div class="stat">'+l.map(m=>m.omCharm?chip(t('om.has_charm',{name:mercName(m)}),'#a8c'):B(th('om.charm',{name:mercName(m),cr:t('ui.cr',{cr:nf(OM_CHARM)})}),()=>{const e=omCharm(m.id);if(e)toast(t(e==='cash'?'om.poor':'om.none'),'bad');renderUI()},{k:'omc'+m.id})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+omCharmHTML()}
// the rest of the crew have views: the pious frown on rituals, and a joker aboard teases the jumpy ones on unlucky days
function omViews(rite){if(!CAR)return 0;const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');let n=0;
  if(rite){for(const m of live)if(m.quirk==='pious'&&!omIs(m)){m.mood=clamp((m.mood||0)-1,0,100);n++}return n}
  if(!live.some(m=>m.quirk==='joker'&&!omIs(m)))return 0;for(const m of live)if(omIs(m)&&!m.omCharm){m.mood=clamp((m.mood||0)-1,0,100);n++}
  if(n)radio('ops','ops.om_tease',{});return n}
{const od=omDaily;omDaily=function(){const r=od();if(r)omViews(false);return r}}
{const orr=omRite;omRite=function(){const r=orr();if(r==='')omViews(true);return r}}
// and lucky days: every seventh day (unless it is also an unlucky one) the superstitious fly loose and confident
const OM_LUCKY=7;
function omGood(){return!!CAR&&CAR.day%OM_LUCKY===0&&!omBad()}
function omGoodDay(){if(!omGood())return 0;let n=0;for(const m of CAR.crew||[]){if(!m||m.st==='dead'||!omIs(m))continue;m.mood=clamp((m.mood||0)+1,0,100);n++}if(n)radio('ops','ops.om_lucky',{});return n}
{const od=omDaily;omDaily=function(){const r=od();omGoodDay();return r}}
{const la=lifeAcc;lifeAcc=function(m){const a=la(m);return omGood()&&m&&m.st!=='dead'&&omIs(m)?a*1.03:a}}
{const oh=omHTML;omHTML=function(){const h=oh();if(!omGood())return h;const n=(CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&omIs(m)).length;return n?h+'<div class="stat">'+chip(t('om.lucky'),'#8c8')+'</div>':h}}
// a death on an unlucky day makes believers: some of the sceptics start counting days too
const OM_SPREAD=.25;
function omSpread(roll){if(!omBad())return 0;let n=0;for(const m of CAR.crew||[]){if(!m||m.st==='dead'||omIs(m))continue;if((roll===undefined?Math.random():roll)<OM_SPREAD){m.omSup=true;n++}}
  if(n)radio('ops','ops.om_spread',{count:n});return n}
{const md=mercDies;mercDies=function(...a){const r=md(...a);try{omSpread()}catch(e){}return r}}
// a charm outlives its owner: it goes to their partner, or else to another believer who has none
function omHeir(m){if(!m||!m.omCharm||!CAR)return null;const live=(CAR.crew||[]).filter(o=>o&&o!==m&&o.st!=='dead');
  const h=live.find(o=>o.id===m.partner&&!o.omCharm)||live.find(o=>omIs(o)&&!o.omCharm);if(!h)return null;h.omCharm=true;if(!omIs(h))h.omSup=true;m.omCharm=false;
  radio('m:'+mercName(h),'crew.om_heir',{name:mercName(m)});return h}
{const md=mercDies;mercDies=function(m,...a){const c=m&&m.omCharm;const r=md(m,...a);if(c)try{omHeir(m)}catch(e){}return r}}
