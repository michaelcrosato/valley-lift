// Round 652: itchy feet. Mercenaries signed up to work. Every third day the crew notice who's been left on the ground: anyone who hasn't flown a job in nine days or more gets restless, a hothead or gambler most of all. Veterans, loners and the pious are content with a quiet spell. You can take the restless ones out on a training run for a credit's worth of fuel, which resets their clock and cheers them up.
function rstLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function rstUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function rstCalm(m){return m.quirk==='veteran'||m.quirk==='loner'||m.quirk==='pious'}
function rstList(){const d=CAR&&CAR.day||0;return rstLive().filter(m=>!rstCalm(m)&&m.rstT!==undefined&&d-m.rstT>=9)}
function rstRun(){if(!CAR)return false;const ls=rstList();if(!ls.length)return false;if(!canPay(1)){toast(t('rst.broke'),'bad');return false}CAR.cr-=1;for(const m of ls){m.rstT=CAR.day||0;rstUp(m,1)}return ls.length}
function rstDay(){if(!CAR)return'none';const d=CAR.day||0;const ok=rstLive();for(const m of ok){if(m.rstT===undefined||(m.jobs||0)!==m.rstJ){m.rstT=d;m.rstJ=m.jobs||0}}if(d%3!==0)return'none';
  const ls=rstList();for(const m of ls)rstUp(m,(m.quirk==='hothead'||m.quirk==='gambler')?-2:-1);return{restless:ls}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rstD===CAR.day)return;if(CAR.rstD!==undefined)rstDay();CAR.rstD=CAR.day}}
function rstHTML(){if(!CAR)return'';const n=rstList().length;if(!n)return'';return'<div class="stat">'+th('rst.n',{count:n})+' '+B(th('rst.run')+' '+t('ui.cr',{cr:nf(1)}),()=>{rstRun();renderUI()},{k:'rstR'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+rstHTML()}
