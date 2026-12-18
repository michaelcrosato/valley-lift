// Round 749: ways of talking. Each faction's people have their own way of speaking: their own words, their own manners at the market table. Every crewmate grew up talking one way, and when you trade in a town held by a faction whose talk someone on your crew knows, that crewmate does the talking and the price comes out a little better. Crew can teach each other. A crewmate who knows a faction's talk can teach it to another over eight days.
const TSY_K=.98,TSY_DAYS=8;
function tsyHash(k){let h=0;k=String(k);for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;return Math.abs(h)}
function tsyOf(m){if(!m)return[];if(!Array.isArray(m.tsy)||!m.tsy.length)m.tsy=[FACS[tsyHash('d'+m.id)%FACS.length]];return m.tsy}
function tsyHere(m){return!!(m&&m.st!=='dead'&&!m.away)}
function tsySpeak(f){return(CAR&&CAR.crew||[]).filter(m=>tsyHere(m)&&tsyOf(m).includes(f))}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);if(!s||!s.own||!CAR||!FAC[s.own])return k;return tsySpeak(s.own).length?k*TSY_K:k}}
function tsyBy(id){return(CAR&&CAR.crew||[]).find(m=>String(m.id)===String(id))||null}
function tsyLearning(mid){return CAR&&CAR.tsyT&&CAR.tsyT[mid]||null}
function tsyTeach(tid,sid,f){if(!CAR||String(tid)===String(sid))return null;const T=tsyBy(tid),S=tsyBy(sid);if(!T||!S||!tsyHere(T)||!tsyHere(S))return null;
  if(!tsyOf(T).includes(f)||tsyOf(S).includes(f)||tsyLearning(sid))return null;const r={f,t:tid,done:(CAR.day||0)+TSY_DAYS};CAR.tsyT=CAR.tsyT||{};CAR.tsyT[sid]=r;
  radio('ops','tsy.start',{teacher:mercName(T),name:mercName(S),fac:facName(f)});return r}
function tsyPair(S){if(!S||tsyLearning(S.id)||!tsyHere(S))return null;const have=tsyOf(S);
  const fs=FACS.filter(f=>!have.includes(f)).sort((a,b)=>towns().filter(s=>s.own===b).length-towns().filter(s=>s.own===a).length||(a<b?-1:1));
  for(const f of fs){const T=tsySpeak(f).find(m=>m.id!==S.id);if(T)return{f,t:T.id}}return null}
function tsyDay(){if(!CAR||!CAR.tsyT)return 0;const d=CAR.day||0;let n=0;
  for(const sid in CAR.tsyT){const r=CAR.tsyT[sid],S=tsyBy(sid),T=tsyBy(r.t);
    if(!S||S.st==='dead'||!T||T.st==='dead'){delete CAR.tsyT[sid];continue}
    if(d>=r.done){delete CAR.tsyT[sid];if(!tsyOf(S).includes(r.f))S.tsy.push(r.f);n++;radio('ops','tsy.learnt',{name:mercName(S),fac:facName(r.f)})}}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tsyD===CAR.day)return;if(CAR.tsyD!==undefined)tsyDay();CAR.tsyD=CAR.day}}
function tsyHTML(){if(!CAR||!(CAR.crew||[]).length)return'';const d=CAR.day||0;let h='<h3>'+th('tsy.title')+'</h3><div class="item"><p class="small">'+th('tsy.line')+'</p>';
  for(const m of CAR.crew){if(m.st==='dead')continue;h+='<p>'+th('tsy.knows',{name:mercName(m),facs:tsyOf(m).map(facName).join(', ')})+'</p>';
    const L=tsyLearning(m.id);if(L){h+='<p class="small">'+th('tsy.busy',{fac:facName(L.f),teacher:mercName(tsyBy(L.t)||m),days:Math.max(0,L.done-d)})+'</p>';continue}
    const p=tsyPair(m);if(p)h+=B(th('tsy.teach',{teacher:mercName(tsyBy(p.t)),fac:facName(p.f)}),()=>{tsyTeach(p.t,m.id,p.f);renderUI()},{k:'tsy_'+m.id})}
  return h+'</div>'}
{const cr0=TAB.crew;TAB.crew=()=>cr0()+tsyHTML()}
