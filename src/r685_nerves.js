// Round 685: shaken nerves. A crewmate wounded on a ground job can come back afraid of that kind of work (a tough one shrugs it off more often). While shaken they fly it badly, lowering the team's odds, and a failure there knocks them down further. Two good jobs of that kind cure it; a veteran crewmate can talk them through once, which counts as one. Left alone, the fear fades after forty days.
const NRV_FADE=40,NRV_CURE=2;
function nrvUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function nrvJob(type){return t('jobt.'+type)}
function nrvAfter(T,before,rolls){let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const out={shaken:0,cured:0,shook:0};
  for(const m of T.crew.map(crewById).filter(Boolean)){const N=m.nrv;
    if(N&&N.type===T.type&&before[m.id]==='ok'){if(T.ok){N.n++;if(N.n>=NRV_CURE){delete m.nrv;nrvUp(m,4);m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.nrv_over',v:{job:nrvJob(T.type)}});radio('m:'+mercName(m),'nrv.over',{job:nrvJob(T.type)});out.cured++;continue}}
      else{nrvUp(m,-2);out.shook++}}
    if(before[m.id]==='ok'&&m.st==='hurt'&&!m.nrv&&!(m.trait==='tough'&&R()<.5)){m.nrv={type:T.type,d:CAR.day||0,n:0,talk:0};radio('m:'+mercName(m),'nrv.start',{job:nrvJob(T.type)});out.shaken++}}
  return out}
{const tb0=teamBack;teamBack=function(T){const before={},h0={};const ms=T.crew.map(crewById).filter(Boolean);for(const m of ms){before[m.id]=m.st;h0[m.id]=(m.hist||[]).length}
  const res=tb0.apply(this,arguments);let ok=null;for(const m of ms){const H=(m.hist||[]).slice(h0[m.id]);for(const e of H){if(e.k==='hist.team_ok')ok=true;else if(e.k==='hist.team_fail'&&ok===null)ok=false}}
  if(ok!==null){T.ok=ok;nrvAfter(T,before)}return res}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);const ms=(ids||[]).map(crewById).filter(Boolean);if(!ms.length||!o)return c;
  const n=ms.filter(m=>m.nrv&&m.nrv.type===o.type).length;return n?clamp(c-.05*n,.1,.95):c}}
function nrvTalk(m){if(!CAR||!m||!m.nrv||m.nrv.talk)return false;const v=CAR.crew.find(x=>x!==m&&x.quirk==='veteran'&&x.st==='ok');if(!v)return false;
  m.nrv.talk=1;m.nrv.n++;nrvUp(m,1);m.rel[v.id]=clamp((m.rel[v.id]||0)+2,-100,100);radio('m:'+mercName(v),'nrv.talk',{name:mercName(m),job:nrvJob(m.nrv.type)});
  if(m.nrv.n>=NRV_CURE){const tp=m.nrv.type;delete m.nrv;nrvUp(m,4);m.hist.push({d:CAR.day||0,k:'hist.nrv_over',v:{job:nrvJob(tp)}})}return true}
function nrvDay(){if(!CAR)return 0;let f=0;for(const m of CAR.crew)if(m.nrv&&(CAR.day||0)-m.nrv.d>=NRV_FADE){delete m.nrv;nrvUp(m,1);f++}return f}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.nrvD===CAR.day)return;if(CAR.nrvD!==undefined)nrvDay();CAR.nrvD=CAR.day}}
function nrvHTML(){if(!CAR)return'';const L=CAR.crew.filter(m=>m.nrv&&m.st!=='dead');if(!L.length)return'';const vet=CAR.crew.some(x=>x.quirk==='veteran'&&x.st==='ok');
  return'<div class="stat">'+L.map(m=>th('nrv.line',{name:mercName(m),job:nrvJob(m.nrv.type)})+(vet&&!m.nrv.talk?' '+B(th('nrv.btn'),()=>{nrvTalk(m);renderUI()},{k:'nrv'+m.id}):'')).join(' · ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+nrvHTML()}
