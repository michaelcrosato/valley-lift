// Round 703: lessons learned. A failed ground job isn't wasted if the crew talk it through. Each failure leaves a lesson about that kind of job, up to two, and the next team sent on that kind of work goes in knowing what went wrong last time, which helps their odds. Once a team wins that kind of job again, the lessons have done their work and are used up.
const TLL_MAX=2,TLL_EDGE=.03;
function tllN(type){return(CAR&&CAR.tll&&CAR.tll[type])||0}
function tllLearn(type){if(!CAR||!type)return 0;CAR.tll=CAR.tll||{};CAR.tll[type]=Math.min(TLL_MAX,(CAR.tll[type]||0)+1);return CAR.tll[type]}
function tllUse(type){if(!CAR||!CAR.tll||!CAR.tll[type])return false;delete CAR.tll[type];return true}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=null;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id])){if(e.k==='hist.team_ok')ok=true;else if(e.k==='hist.team_fail'&&ok===null)ok=false}
  if(ok===true)tllUse(T.type);else if(ok===false){const n0=tllN(T.type);if(tllLearn(T.type)>n0){const L=ms.find(m=>m.st!=='dead');if(L)radio('m:'+mercName(L),'tll.learned',{job:th('jobt.'+T.type)})}}return res}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);if(!o||!(ids||[]).length)return c;const n=tllN(o.type);return n?clamp(c+n*TLL_EDGE,.1,.95):c}}
{const tp0=tpbLines;tpbLines=function(o,ids){const L=tp0.apply(this,arguments);if(o&&(ids||[]).length&&tllN(o.type))L.push(th('tpb.tll',{n:tllN(o.type)}));return L}}
