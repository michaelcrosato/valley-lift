// Round 662: debriefs. A failed job leaves the crew sore. The next morning, if you call a proper debrief, everyone talks it through and feels a little better. If you don't, a veteran takes the most shaken crewmate aside for a quiet word, and any hothead looks for someone to blame, usually the crewmate they like least, who takes it badly.
function dbfLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function dbfUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function dbfFailed(){if(!CAR)return;CAR.dbfP=true;CAR.dbfHeld=false}
function dbfHold(){if(!CAR||!CAR.dbfP||CAR.dbfHeld)return false;CAR.dbfHeld=true;return true}
function dbfDay(){if(!CAR||!CAR.dbfP)return'none';const L=dbfLive();CAR.dbfP=false;
  if(CAR.dbfHeld){CAR.dbfHeld=false;for(const m of L)dbfUp(m,1);CAR.dbfN=(CAR.dbfN||0)+1;return{kind:'held'}}
  const res={kind:'none',aside:null,blames:[]};const vet=L.find(m=>m.quirk==='veteran');
  if(vet){const low=L.filter(m=>m!==vet&&m.quirk!=='veteran').sort((a,b)=>(a.mood||0)-(b.mood||0))[0];if(low){dbfUp(low,2);low.rel[vet.id]=clamp((low.rel[vet.id]||0)+2,-100,100);res.aside=[vet,low]}}
  for(const h of L){if(h.quirk!=='hothead')continue;const tg=L.filter(o=>o!==h).sort((a,b)=>(h.rel[a.id]||0)-(h.rel[b.id]||0))[0];if(!tg)continue;
    dbfUp(tg,-2);tg.rel[h.id]=clamp((tg.rel[h.id]||0)-3,-100,100);radio('m:'+mercName(h),'dbf.blame',{name:mercName(tg)});res.blames.push([h,tg])}
  return res}
{const f=fail;fail=function(m,why){const was=m&&m.stage;const r=f.apply(this,arguments);if(m&&was!=='done'&&CAR)dbfFailed();return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.dbfD===CAR.day)return;if(CAR.dbfD!==undefined)dbfDay();CAR.dbfD=CAR.day}}
function dbfHTML(){if(!CAR)return'';let s='';if(CAR.dbfP)s=CAR.dbfHeld?th('dbf.set'):th('dbf.sore')+' '+B(th('dbf.hold'),()=>{dbfHold();renderUI()},{k:'dbfH'});
  if(CAR.dbfN)s+=(s?' ':'')+th('dbf.n',{count:CAR.dbfN});return s?'<div class="stat">'+s+'</div>':''}
{const cr=TAB.crew;TAB.crew=()=>cr()+dbfHTML()}
