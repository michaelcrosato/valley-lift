// Round 568: skipping stones at the river. Outside winter, every few days the crew walk down to the water and see who can make a flat stone hop the most times. Sharp and swift crew have the knack. Whoever sets a new camp record never stops talking about it, and the pilot can throw too.
function stkLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function stkSkill(m){return(m.trait==='sharp'?2:0)+(m.trait==='swift'?1:0)}
function stkReady(){return!!CAR&&seasonOf()!=='winter'&&stkLive().length>=2&&(CAR.stkLast===undefined||(CAR.day||0)-CAR.stkLast>=5)}
function stkThrow(sk,x){return Math.floor(x*6)+sk}
function stkGo(roll){if(!stkReady())return'none';CAR.stkLast=CAR.day||0;const L=stkLive();const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const r0=roll==null?Math.random():roll;
  let best=null,bn=-1;L.forEach((m,i)=>{const n=stkThrow(stkSkill(m),(r0+i*.37)%1);if(n>bn){bn=n;best=m}up(m,1)});
  const rec=CAR.stkRec||{n:0};if(bn>rec.n){CAR.stkRec={n:bn,id:best.id,nm:mercName(best)};up(best,3);radio('m:'+mercName(best),'stk.record',{count:bn});return'record'}
  up(best,1);return'outing'}
function stkPilot(roll){if(!CAR||CAR.stkPD===CAR.day||seasonOf()==='winter')return-1;CAR.stkPD=CAR.day;const n=stkThrow(1,roll==null?Math.random():roll);const rec=CAR.stkRec||{n:0};
  if(n>rec.n){CAR.stkRec={n,id:'pilot',nm:''};for(const m of stkLive())m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.stk_record',{count:n})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.stkD===CAR.day)return;if(CAR.stkD!==undefined&&stkReady())stkGo();CAR.stkD=CAR.day}}
function stkHTML(){if(!CAR||seasonOf()==='winter'||stkLive().length<2)return'';const r=CAR.stkRec;
  const who=!r?'':(r.id==='pilot'?th('stk.rec_pilot',{count:r.n}):th('stk.rec',{count:r.n,name:r.nm||''}));
  return'<div class="stat">'+th('stk.title')+(who?' '+who:'')+(CAR.stkPD===CAR.day?'':' '+B(th('stk.throw'),()=>{stkPilot();renderUI()},{k:'stkthrow'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+stkHTML()}
