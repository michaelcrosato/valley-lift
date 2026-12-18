// Round 634: confidences. A romantic or homesick crewmate sometimes needs to tell someone what's on their mind, and they pick their closest friend in the crew. Sharing it lifts them and draws the two closer. But if that friend is a joker or a storyteller, the story may get around the bunkroom, and finding out hurts badly. A posted no-gossip rule halves the chance of that.
function cnfLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function cnfBest(m,ok){return ok.filter(x=>x!==m&&(m.rel[x.id]||0)>=40).sort((x,y)=>(m.rel[y.id]||0)-(m.rel[x.id]||0))[0]}
function cnfDay(rolls){if(!CAR)return'none';if((CAR.day||0)%4!==1)return'none';const ok=cnfLive();let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const cs=ok.filter(m=>(m.quirk==='romantic'||m.quirk==='homesick')&&cnfBest(m,ok));if(!cs.length)return'none';
  if(R()>=.5)return'quiet';const c=cs[Math.min(cs.length-1,Math.floor(R()*cs.length))];const f=cnfBest(c,ok);
  c.rel[f.id]=clamp((c.rel[f.id]||0)+2,-100,100);f.rel[c.id]=clamp((f.rel[c.id]||0)+2,-100,100);c.mood=clamp((c.mood||0)+1,0,100);CAR.cnfN=(CAR.cnfN||0)+1;
  if((f.quirk==='joker'||f.quirk==='storyteller')&&R()<(CAR.gspBan?.15:.3)){c.rel[f.id]=clamp((c.rel[f.id]||0)-8,-100,100);c.mood=clamp((c.mood||0)-2,0,100);
    (c.hist=c.hist||[]).push({d:CAR.day||0,k:'hist.cnf_leak'});radio('m:'+mercName(c),'cnf.leak',{name:mercName(f)});return{c,f,leak:true}}
  return{c,f,leak:false}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.cnfD===CAR.day)return;if(CAR.cnfD!==undefined)cnfDay();CAR.cnfD=CAR.day}}
