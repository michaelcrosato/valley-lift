// Round 692: a winning run. Ground jobs that keep coming home with the pay build a run. From the third win in a row, word gets round: each further win adds to what clients pay, up to a quarter more, and at five in a row better hands start turning up to be hired. The crew cheer each milestone. One failure ends the run, and a long run's end stings.
const TWS_FROM=3,TWS_STEP=.05,TWS_CAP=.25;
function twsMult(n){return 1+Math.min(TWS_CAP,Math.max(0,n-TWS_FROM+1)*TWS_STEP)}
function twsAfter(ok){if(!CAR)return null;const S=CAR.tws=CAR.tws||{n:0,best:0};
  if(ok){S.n++;S.best=Math.max(S.best,S.n);if(S.n===5||S.n===10){for(const m of CAR.crew)if(m.st==='ok'||m.st==='hurt'){m.mood=clamp((m.mood||0)+2,0,100);m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.tws',v:{n:S.n}})}radio('ops','tws.mile',{n:S.n})}return S.n}
  if(S.n>=TWS_FROM){for(const m of CAR.crew)if(m.st==='ok'||m.st==='hurt')m.mood=clamp((m.mood||0)-1,0,100);radio('ops','tws.end',{n:S.n})}S.n=0;return 0}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;
  const n=(CAR&&CAR.tws&&CAR.tws.n)||0;const r0=T.reward;T.reward=Math.round(r0*twsMult(n+1));let res;try{res=tb0.apply(this,arguments)}finally{T.reward=r0}
  let ok=null;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id])){if(e.k==='hist.team_ok')ok=true;else if(e.k==='hist.team_fail'&&ok===null)ok=false}
  if(ok!==null)twsAfter(ok);return res}}
{const gc0=genCands;genCands=function(){const r=gc0.apply(this,arguments);if(CAR&&CAR.tws&&CAR.tws.n>=5&&CAR.cands&&CAR.cands.length){const c=CAR.cands[0];c.lvl=(c.lvl||1)+1;c.wage=Math.round((90+c.lvl*35)*(c.trait==='cheap'?.7:c.trait==='greedy'?1.4:1)/5)*5;c.fee=c.wage*4}return r}}
function twsHTML(){if(!CAR||!CAR.tws||CAR.tws.n<1)return'';const n=CAR.tws.n;return'<div class="stat">'+th('tws.line',{n,pct:Math.round((twsMult(n+1)-1)*100),best:CAR.tws.best})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+twsHTML()}
