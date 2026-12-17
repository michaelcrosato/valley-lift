// Round 582: sleepwalking. After a hard stretch, a crew member in a very low mood can start walking in their sleep. Some nights they raid the kitchen, which annoys the cook and delights the jokers; some nights they wander outside and catch a chill. A bell on the bunkroom door means someone wakes and walks them back to bed. Ten good-mood days in a row and the sleepwalking stops.
function slwLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function slwWho(){return CAR&&CAR.slwId!=null?slwLive().find(m=>m.id===CAR.slwId)||null:null}
function slwStart(){if(!CAR||slwWho())return null;const m=slwLive().find(x=>(x.mood||0)<30);if(!m)return null;CAR.slwId=m.id;CAR.slwCalm=0;return m}
function slwBell(){if(!CAR||CAR.slwBell)return false;if(!canPay(1)){toast(t('slw.broke'),'bad');return false}CAR.cr-=1;CAR.slwBell=true;return true}
function slwNight(roll){const s=slwWho();if(!s){CAR&&(CAR.slwId=null);return'none'}const r=roll==null?Math.random():roll;if(r<.5)return'still';const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const L=slwLive();
  if(CAR.slwBell){up(s,1);for(const m of L)if(m!==s&&m.quirk==='joker')up(m,1);CAR.slwCaught=(CAR.slwCaught||0)+1;return'caught'}
  if(r<.7){for(const m of L)if(m!==s){if(m.quirk==='cook')up(m,-1);if(m.quirk==='joker')up(m,1)}radio('m:'+mercName(s),'slw.kitchen',{});return'kitchen'}
  if(r<.85){up(s,-2);if(typeof clCatch==='function')clCatch(s);radio('m:'+mercName(s),'slw.outside',{});return'outside'}return'wander'}
function slwDay(){const s=slwWho();if(!s){if(CAR)CAR.slwId=null;return slwStart()?'started':'none'}if((s.mood||0)>=50)CAR.slwCalm=(CAR.slwCalm||0)+1;else CAR.slwCalm=0;
  if(CAR.slwCalm>=10){s.mood=clamp((s.mood||0)+2,0,100);CAR.slwId=null;CAR.slwCalm=0;radio('m:'+mercName(s),'slw.cured',{});return'cured'}return'walking'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.slwD===CAR.day)return;if(CAR.slwD!==undefined){if(slwDay()==='walking')slwNight()}CAR.slwD=CAR.day}}
function slwHTML(){const s=slwWho();if(!s)return'';return'<div class="stat">'+th('slw.title',{name:mercName(s)})+(CAR.slwBell?' '+th('slw.bell_have'):' '+B(th('slw.bell')+' '+t('ui.cr',{cr:nf(1)}),()=>{slwBell();renderUI()},{k:'slwbell'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+slwHTML()}
