// Round 584: a treehouse lookout. The crew build it in four stages: a platform, walls, a roof and a rope ladder. Each stage costs a little and a day's work, and a builder can slip and fall. Once it's finished, loners, romantics and storytellers like to sit up there, and whoever is up top spots a fox before it reaches the hen coop.
const TRH_N=4;
function trhLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function trhBuilder(){const L=trhLive();return L.find(m=>m.trait==='swift')||L.find(m=>m.trait==='tough')||L[0]||null}
function trhDone(){return!!CAR&&(CAR.trh||0)>=TRH_N}
function trhBuild(roll){if(!CAR||trhDone()||CAR.trhBD===CAR.day)return'none';const b=trhBuilder();if(!b)return'none';if(!canPay(2)){toast(t('trh.broke'),'bad');return'broke'}CAR.cr-=2;CAR.trhBD=CAR.day;
  const r=roll==null?Math.random():roll;if(r<.1){b.mood=clamp((b.mood||0)-2,0,100);radio('m:'+mercName(b),'trh.fell',{});return'fell'}
  CAR.trh=(CAR.trh||0)+1;b.mood=clamp((b.mood||0)+1,0,100);if(trhDone()){for(const m of trhLive())m.mood=clamp((m.mood||0)+2,0,100);radio('m:'+mercName(b),'trh.done',{});return'done'}return'stage'}
function trhDaily(){if(!trhDone()||(CAR.trhUp!==undefined&&(CAR.day||0)-CAR.trhUp<3))return 0;CAR.trhUp=CAR.day||0;let n=0;
  for(const m of trhLive())if(m.quirk==='loner'||m.quirk==='romantic'||m.quirk==='storyteller'){m.mood=clamp((m.mood||0)+1,0,100);n++}return n}
if(typeof henDay==='function'){const base=henDay;henDay=function(roll){if(!CAR||!CAR.henN||CAR.henDD===CAR.day||!trhDone()||CAR.henFence)return base(roll);const r=roll==null?Math.random():roll;
  CAR.henFence=true;const res=base(r);CAR.henFence=false;if(r<.05){CAR.trhFox=(CAR.trhFox||0)+1;radio('pilot','pilot.trh_fox',{});return'spotted'}return res}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.trhD===CAR.day)return;if(CAR.trhD!==undefined)trhDaily();CAR.trhD=CAR.day}}
function trhHTML(){if(!CAR||!trhLive().length)return'';const s=CAR.trh||0;if(trhDone())return'<div class="stat">'+th('trh.have')+(CAR.trhFox?' '+th('trh.fox',{count:CAR.trhFox}):'')+'</div>';
  return'<div class="stat">'+th(s?'trh.prog_'+s:'trh.title')+(CAR.trhBD===CAR.day?'':' '+B(th('trh.build_'+(s+1))+' '+t('ui.cr',{cr:nf(2)}),()=>{trhBuild();renderUI()},{k:'trhbuild'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+trhHTML()}
