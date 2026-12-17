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
// Round 518: streaks and neglect. Three strict passes in a row earn the bunkroom a pennant; two weeks without any look and the place turns into a sty.
const ISP_PENNANT=3,ISP_MESS=14;
function ispStreak(mode){if(mode==='strict'){CAR.ispRun=(CAR.ispRun||0)+1;if(CAR.ispRun%ISP_PENNANT===0){for(const m of ispLive()){m.mood=clamp((m.mood||0)+2,0,100);if(m.trait==='sharp')m.loy=clamp((m.loy||0)+1,0,100)}CAR.ispFlags=(CAR.ispFlags||0)+1;radio('pilot','pilot.isp_pennant',{});return'pennant'}}else CAR.ispRun=0;delete CAR.ispMess;return''}
{const od=ispDo;ispDo=function(mode){const r=od(mode);if(r==='')ispStreak(mode);return r}}
function ispDaily(){if(!CAR||!ispLive().length)return'';const d=CAR.day||0;if(CAR.ispDay===undefined){CAR.ispDay=d;return''}
  if(!CAR.ispMess&&d-CAR.ispDay>=ISP_MESS){CAR.ispMess=1;CAR.ispRun=0;for(const m of ispLive())if(m.quirk!=='joker'&&m.quirk!=='loner')m.mood=clamp((m.mood||0)-1,0,100);radio('pilot','pilot.isp_mess',{});return'mess'}return''}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ispD===CAR.day)return;if(CAR.ispD!==undefined)ispDaily();CAR.ispD=CAR.day}}
function ispFlagHTML(){return CAR&&CAR.ispFlags?'<div class="stat">'+th('isp.flags',{count:CAR.ispFlags})+'</div>':''}
{const cr=TAB.crew;TAB.crew=()=>cr()+ispFlagHTML()}
