// Round 670: inside jokes. Two crewmates who get on well end up with a joke only they understand. Every fifth day a close pair may start one, and each joke they share gives them a laugh every fifth day after that. Jokes run their course after a month. When there are lots of them going round, a crewmate who isn't in on any of them starts to feel left out, though a loner doesn't mind.
function ijkUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function ijkHas(a,b){return(CAR.ijk||[]).some(j=>(j.a===a.id&&j.b===b.id)||(j.a===b.id&&j.b===a.id))}
function ijkDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%5!==2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const L=bnkAll(),by=new Map(L.map(m=>[m.id,m]));CAR.ijk=(CAR.ijk||[]).filter(j=>d-j.d<30&&by.has(j.a)&&by.has(j.b));const res={laugh:0,made:null,out:0};
  for(const j of CAR.ijk){ijkUp(by.get(j.a),1);ijkUp(by.get(j.b),1);res.laugh++}
  if(CAR.ijk.length<5){outer:for(const a of L)for(const b of L){if(a===b||a.id>b.id)continue;if((a.rel[b.id]||0)<40||(b.rel[a.id]||0)<40||ijkHas(a,b))continue;
    if(R()<.35){CAR.ijk.push({a:a.id,b:b.id,d});ijkUp(a,2);ijkUp(b,2);CAR.ijkN=(CAR.ijkN||0)+1;
      for(const [x,y] of [[a,b],[b,a]]){x.hist=x.hist||[];x.hist.push({d,k:'hist.ijk',v:{name:mercName(y)}})}
      radio('m:'+mercName(a),'ijk.new.'+(CAR.ijkN%3),{name:mercName(b)});res.made=[a,b];break outer}}}
  if(CAR.ijk.length>=3){const inn=new Set(CAR.ijk.flatMap(j=>[j.a,j.b]));for(const m of L)if(!inn.has(m.id)&&m.quirk!=='loner'){ijkUp(m,-1);res.out++}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ijkD===CAR.day)return;if(CAR.ijkD!==undefined)ijkDay();CAR.ijkD=CAR.day}}
function ijkHTML(){if(!CAR||!(CAR.ijk||[]).length)return'';return'<div class="stat">'+th('ijk.n',{count:CAR.ijk.length})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ijkHTML()}
