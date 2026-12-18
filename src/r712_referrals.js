// Round 712: word of mouth. Finish three flown jobs in a row for one faction without letting them down, and they put your name forward to a faction they get along with. The next job you finish for that faction within ten days pays a fifth more and wins you a little extra goodwill. One failed job for a faction ends your run with them, and they recommend you to nobody until you build it back up.
const TRF_RUN=3,TRF_DAYS=10,TRF_BONUS=.2;
function trfRun(f){return CAR&&CAR.trf?CAR.trf[f]||0:0}
function trfPickFor(f){const L=FACS.filter(o=>o!==f&&CAR.fac[o]&&standing(o)!=='hostile');if(!L.length)return null;L.sort((a,b)=>rel(f,b)-rel(f,a));return L[0]}
function trfDone(f){if(!CAR||!f||!FACS.includes(f))return null;CAR.trf=CAR.trf||{};CAR.trfRef=CAR.trfRef||[];let paid=0;
  const R=CAR.trfRef.find(x=>x.to===f&&(CAR.day||0)<=x.until);
  if(R){CAR.trfRef=CAR.trfRef.filter(x=>x!==R);addRep(f,2);radio('fac:'+f,'trf.used',{fac:facName(f),from:facName(R.from)});paid=1}
  CAR.trf[f]=trfRun(f)+1;let made=null;
  if(CAR.trf[f]>=TRF_RUN){CAR.trf[f]=0;const o=trfPickFor(f);if(o&&!CAR.trfRef.some(x=>x.to===o)){made={from:f,to:o,until:(CAR.day||0)+TRF_DAYS};CAR.trfRef.push(made);radio('fac:'+f,'trf.made',{fac:facName(f),to:facName(o)})}}
  return{paid,made}}
function trfFail(f){if(!CAR||!f)return false;CAR.trf=CAR.trf||{};const had=trfRun(f)>0;CAR.trf[f]=0;return had}
function trfDay(){if(!CAR||!CAR.trfRef)return 0;const d=CAR.day||0,n0=CAR.trfRef.length;CAR.trfRef=CAR.trfRef.filter(x=>d<=x.until);return n0-CAR.trfRef.length}
{const c0=complete;complete=function(m){const was=m&&m.stage;let bonus=0;
  if(m&&was!=='done'&&CAR&&CAR.trfRef&&CAR.trfRef.some(x=>x.to===m.client&&(CAR.day||0)<=x.until))bonus=Math.round(m.reward*TRF_BONUS);
  const r=c0.apply(this,arguments);if(m&&was!=='done'&&m.stage==='done'){const res=trfDone(m.client);if(res&&res.paid&&bonus>0)money(bonus)}return r}}
{const f0=fail;fail=function(m){const was=m&&m.stage;const r=f0.apply(this,arguments);if(m&&was!=='done')trfFail(m.client);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.trfD===CAR.day)return;if(CAR.trfD!==undefined)trfDay();CAR.trfD=CAR.day}}
function trfHTML(){if(!CAR)return'';const R=(CAR.trfRef||[]).filter(x=>(CAR.day||0)<=x.until),runs=FACS.filter(f=>trfRun(f)>0);if(!R.length&&!runs.length)return'';
  let h='<h3>'+th('trf.title')+'</h3>';for(const x of R)h+='<p class="small">'+th('trf.line',{from:facName(x.from),to:facName(x.to),pct:Math.round(TRF_BONUS*100),days:x.until-(CAR.day||0)})+'</p>';
  for(const f of runs)h+='<p class="small dim">'+th('trf.run',{fac:facName(f),n:trfRun(f),need:TRF_RUN})+'</p>';return h}
{const fx0=TAB.factions;TAB.factions=()=>trfHTML()+fx0()}
