// Bunk inspection: once a week, someone walks the bunkroom with a torch. Strict, and the tidy ones glow while colds stop spreading; easy, and the kitchen suffers.
const ISP_EVERY=7,ISP_GUARD=.3;
function ispLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function ispReady(){return!!(CAR&&ispLive().length&&(CAR.ispDay===undefined||(CAR.day||0)-CAR.ispDay>=ISP_EVERY))}
function ispClean(){return!!(CAR&&CAR.ispClean!==undefined&&(CAR.day||0)<CAR.ispClean)}
function ispDo(mode){if(!ispReady())return'none';const d=CAR.day||0,L=ispLive();
  if(mode==='strict'){for(const m of L){const v=m.trait==='sharp'||m.quirk==='veteran'?1:(m.quirk==='hothead'||m.quirk==='joker'?-1:0);if(v)m.mood=clamp((m.mood||0)+v,0,100)}CAR.ispClean=d+ISP_EVERY;radio('pilot','pilot.isp_strict',{})}
  else if(mode==='easy'){for(const m of L){const v=m.quirk==='hothead'||m.quirk==='joker'?1:(m.quirk==='cook'?-1:0);if(v)m.mood=clamp((m.mood||0)+v,0,100)}delete CAR.ispClean;radio('pilot','pilot.isp_easy',{})}
  else return'none';CAR.ispDay=d;saveCareer&&saveCareer();return''}
if(typeof clCatch==='function'){const cc=clCatch;clCatch=function(m){if(ispClean()&&Math.random()<ISP_GUARD)return false;return cc(m)}}
function ispHTML(){if(!ispReady())return'';return'<div class="stat">'+th('isp.title')+' '+B(th('isp.strict'),()=>{ispDo('strict');renderUI()},{k:'isps'})+' '+B(th('isp.easy'),()=>{ispDo('easy');renderUI()},{k:'ispe'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ispHTML()}
