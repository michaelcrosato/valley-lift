// Round 638: good days. The flip side of rough days: a crewmate whose mood is riding very high sometimes has a burst of goodwill that spreads. A cook throws together a feast and everyone eats well. A storyteller holds the room for an evening. A joker seeks out whoever is lowest and cheers them up. A veteran takes the least experienced crewmate aside and shows them a few things. A pious crewmate leads a quiet moment of thanks. Anyone else stands a round of tea for a friend. The giver comes away well liked, and it can happen to the same person at most once every ten days.
function glwLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function glwKind(m){return{cook:'feast',storyteller:'story',joker:'cheer',veteran:'teach',pious:'thanks'}[m.quirk]||'tea'}
function glwUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function glwDay(rolls){if(!CAR)return[];const d=CAR.day||0;const ok=glwLive();let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const out=[];
  for(const m of ok){if((m.mood||0)<85||(m.glwT!==undefined&&d-m.glwT<10))continue;if(R()>=.25)continue;const others=ok.filter(x=>x!==m);if(!others.length)continue;
    const kind=glwKind(m);m.glwT=d;let who=others;
    if(kind==='feast'||kind==='story'||kind==='thanks'){for(const o of others)glwUp(o,kind==='feast'?2:1)}
    else if(kind==='cheer'){who=[others.slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0]];glwUp(who[0],3)}
    else if(kind==='teach'){who=[others.slice().sort((a,b)=>(a.lvl||1)-(b.lvl||1)||(a.xp||0)-(b.xp||0))[0]];who[0].xp=(who[0].xp||0)+20;glwUp(who[0],1)}
    else{who=[others.slice().sort((a,b)=>(m.rel[b.id]||0)-(m.rel[a.id]||0))[0]];glwUp(who[0],2)}
    for(const o of who)o.rel[m.id]=clamp((o.rel[m.id]||0)+2,-100,100);
    radio('m:'+mercName(m),'glw.'+kind,{});out.push({m,kind,who})}
  return out}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.glwD===CAR.day)return;if(CAR.glwD!==undefined)glwDay();CAR.glwD=CAR.day}}
