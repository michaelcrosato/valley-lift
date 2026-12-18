// Round 637: rough days. A crewmate whose mood has sunk very low may snap. How depends on who they are: a hothead breaks something in the hangar (it costs to replace, and the crew think less of them), a joker's prank turns mean and spoils someone else's day, a loner, homesick or romantic crewmate shuts themselves away, and anyone else just has a long, silent sulk. Letting it out helps them climb back up. A pious crewmate who sits with them afterwards helps more, and the two grow closer. It can happen to the same person at most once every ten days.
function brkLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function brkKind(m){return m.quirk==='hothead'?'smash':m.quirk==='joker'?'mean':(m.quirk==='loner'||m.quirk==='homesick'||m.quirk==='romantic')?'hide':'sulk'}
function brkDay(rolls){if(!CAR)return[];const d=CAR.day||0;const ok=brkLive();let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const out=[];
  for(const m of ok){if((m.mood||0)>=20||(m.brkT!==undefined&&d-m.brkT<10))continue;if(R()>=.3)continue;const kind=brkKind(m);m.brkT=d;
    const others=ok.filter(x=>x!==m);let victim=null;
    if(kind==='smash'){const c=Math.min(2,Math.max(0,CAR.cr||0));CAR.cr=(CAR.cr||0)-c;for(const o of others)o.rel[m.id]=clamp((o.rel[m.id]||0)-2,-100,100)}
    else if(kind==='mean'&&others.length){victim=others[Math.min(others.length-1,Math.floor(R()*others.length))];victim.mood=clamp((victim.mood||0)-2,0,100);victim.rel[m.id]=clamp((victim.rel[m.id]||0)-3,-100,100)}
    m.mood=clamp((m.mood||0)+10,0,100);const p=others.find(x=>x.quirk==='pious');
    if(p){m.mood=clamp(m.mood+3,0,100);m.rel[p.id]=clamp((m.rel[p.id]||0)+3,-100,100);p.rel[m.id]=clamp((p.rel[m.id]||0)+3,-100,100)}
    (m.hist=m.hist||[]).push({d,k:'hist.brk'});radio('m:'+mercName(m),'brk.'+kind,{});out.push({m,kind,victim,p})}
  return out}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.brkD===CAR.day)return;if(CAR.brkD!==undefined)brkDay();CAR.brkD=CAR.day}}
