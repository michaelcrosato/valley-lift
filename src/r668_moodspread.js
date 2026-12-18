// Round 668: moods spread. Spirits are catching. Every other day, someone very low drags down their roommate and their closest friend a little, and someone in high spirits lifts them. Pious crew and veterans are steady and don't catch a low mood. A joker in high spirits spreads it to the whole crew.
function mspUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function mspBest(m,L){return L.filter(o=>o!==m).sort((a,b)=>(m.rel[b.id]||0)-(m.rel[a.id]||0)).find(o=>(m.rel[o.id]||0)>=30)||null}
function mspDay(){if(!CAR)return'none';if((CAR.day||0)%2!==0)return'none';const L=bnkAll();const snap=new Map(L.map(m=>[m,m.mood||0]));const res={down:0,up:0};
  for(const m of L){const md=snap.get(m);if(md>=25&&md<=80)continue;
    if(md>80&&m.quirk==='joker'){for(const o of L)if(o!==m){mspUp(o,1);res.up++}continue}
    const near=new Set([bnkMate(m),mspBest(m,L)].filter(Boolean));
    for(const o of near){if(md<25){if(o.quirk==='pious'||o.quirk==='veteran')continue;mspUp(o,-1);res.down++}else{mspUp(o,1);res.up++}}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mspD===CAR.day)return;if(CAR.mspD!==undefined)mspDay();CAR.mspD=CAR.day}}
function mspHTML(){if(!CAR)return'';const L=bnkAll();const lo=L.filter(m=>(m.mood||0)<25).length,hi=L.filter(m=>(m.mood||0)>80).length;if(!lo&&!hi)return'';
  return'<div class="stat">'+(lo?th('msp.low',{count:lo}):'')+(lo&&hi?' ':'')+(hi?th('msp.high',{count:hi}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mspHTML()}
