// Round 666: missed friends. When someone leaves the outfit, whatever the reason, the crewmates who were close to them feel it (a loner a little less). Their closest friend keeps getting letters from them for a month after, every ten days or so, and each one cheers them up.
function gonLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok'||m.st==='hurt')}
function gonUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function gonLeft(m){if(!CAR||!m)return null;const fr=(CAR.crew||[]).filter(o=>o!==m&&o.st!=='dead'&&(o.rel[m.id]||0)>=40).sort((a,b)=>(b.rel[m.id]||0)-(a.rel[m.id]||0));
  for(const o of fr)gonUp(o,o.quirk==='loner'?-1:-2);if(fr.length){(CAR.gonL=CAR.gonL||[]).push({name:mercName(m),to:fr[0].id,d:CAR.day||0});CAR.gonN=(CAR.gonN||0)+1}
  return fr}
{const ds=dismiss;dismiss=function(id){const m=CAR&&(CAR.crew||[]).find(x=>x.id===id);if(m)gonLeft(m);return ds.apply(this,arguments)}}
function gonDay(){if(!CAR||!CAR.gonL||!CAR.gonL.length)return[];const d=CAR.day||0;const out=[];
  for(const e of CAR.gonL){const age=d-e.d;if(age<=0||age>30||age%10!==0)continue;const f=gonLive().find(o=>o.id===e.to);if(!f)continue;gonUp(f,2);radio('m:'+mercName(f),'gon.letter',{name:e.name});out.push(f)}
  CAR.gonL=CAR.gonL.filter(e=>d-e.d<30);return out}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gonD===CAR.day)return;if(CAR.gonD!==undefined)gonDay();CAR.gonD=CAR.day}}
function gonHTML(){if(!CAR||!CAR.gonL||!CAR.gonL.length)return'';return'<div class="stat">'+th('gon.n',{count:CAR.gonL.length})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gonHTML()}
