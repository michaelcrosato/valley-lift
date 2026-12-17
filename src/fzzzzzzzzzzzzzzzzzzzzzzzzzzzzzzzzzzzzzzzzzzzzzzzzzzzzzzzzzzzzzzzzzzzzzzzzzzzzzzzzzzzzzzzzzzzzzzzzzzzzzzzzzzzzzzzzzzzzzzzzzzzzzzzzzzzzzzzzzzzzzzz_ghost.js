// Round 559: ghost stories around the stove. Every so often a storyteller or veteran tells a tale about the valley after dark. Most of the crew love it. The most nervous listener, if not tough or a veteran, sleeps badly, and a joker may wait behind the door to make it worse.
function ghsLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function ghsTeller(){return ghsLive().find(m=>m.quirk==='storyteller')||ghsLive().find(m=>m.quirk==='veteran')||null}
function ghsReady(){return!!CAR&&ghsLive().length>=3&&!!ghsTeller()&&(CAR.ghsLast===undefined||(CAR.day||0)-CAR.ghsLast>=6)}
function ghsNight(roll){if(!ghsReady())return'none';const L=ghsLive(),tl=ghsTeller();CAR.ghsLast=CAR.day||0;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  for(const m of L)up(m,(m===tl||m.quirk==='joker'||m.quirk==='romantic')?2:1);
  const jumpy=L.filter(m=>m!==tl&&m.trait!=='tough'&&m.quirk!=='veteran').sort((a,b)=>(a.mood||0)-(b.mood||0))[0];
  radio('m:'+mercName(tl),'ghs.tale',{});if(!jumpy)return'tale';up(jumpy,-2);jumpy.ghsScared=(jumpy.ghsScared||0)+1;
  const jk=L.find(m=>m.quirk==='joker'&&m!==jumpy);
  if(jk&&(roll==null?Math.random():roll)<.3){up(jumpy,-1);for(const m of L)if(m!==jumpy)up(m,1);radio('m:'+mercName(jumpy),'ghs.prank',{});return'prank'}
  return'spooked'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ghsD===CAR.day)return;if(CAR.ghsD!==undefined&&ghsReady())ghsNight();CAR.ghsD=CAR.day}}
function ghsHTML(){if(!CAR)return'';const tl=ghsTeller();if(!tl||ghsLive().length<3)return'';const n=ghsLive().reduce((s,m)=>s+(m.ghsScared||0),0);
  return'<div class="stat">'+th('ghs.who',{name:mercName(tl)})+(n?' '+th('ghs.scared',{count:n}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ghsHTML()}
