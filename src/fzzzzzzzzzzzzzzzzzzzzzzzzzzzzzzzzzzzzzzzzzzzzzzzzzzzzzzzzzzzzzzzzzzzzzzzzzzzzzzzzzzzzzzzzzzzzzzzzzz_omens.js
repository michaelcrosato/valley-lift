// omens: some crew are superstitious. Every thirteenth day is unlucky to them; they fly tense and shoot worse unless you humour them with a small ritual
const OM_P=.35,OM_EVERY=13;
function omIs(m){if(m.omSup===undefined)m.omSup=Math.random()<OM_P;return!!m.omSup}
function omBad(){return!!CAR&&CAR.day%OM_EVERY===0}
function omUneasy(m){return omBad()&&m&&m.st!=='dead'&&omIs(m)&&CAR.omRite!==CAR.day}
function omDaily(){if(!omBad())return 0;let n=0;for(const m of CAR.crew||[]){if(!m||m.st==='dead'||!omIs(m))continue;m.mood=clamp((m.mood||0)-2,0,100);n++}
  if(n)radio('ops','ops.om_day',{count:n});return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.omD===CAR.day)return;if(CAR.omD!==undefined)omDaily();CAR.omD=CAR.day}}
{const la=lifeAcc;lifeAcc=function(m){const a=la(m);return omUneasy(m)?a*.95:a}}
function omRite(){if(!omBad())return'none';if(CAR.omRite===CAR.day)return'done';CAR.omRite=CAR.day;
  for(const m of CAR.crew||[])if(m&&m.st!=='dead'&&omIs(m))m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.om_rite',{});return''}
function omHTML(){if(!CAR||!omBad())return'';const n=(CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&omIs(m)).length;if(!n)return'';
  return'<div class="stat">'+chip(t('om.day',{count:n}),'#a8c')+' '+(CAR.omRite===CAR.day?chip(t('om.done'),'#8c8'):B(th('om.rite'),()=>{omRite();renderUI()},{k:'omrite'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+omHTML()}
