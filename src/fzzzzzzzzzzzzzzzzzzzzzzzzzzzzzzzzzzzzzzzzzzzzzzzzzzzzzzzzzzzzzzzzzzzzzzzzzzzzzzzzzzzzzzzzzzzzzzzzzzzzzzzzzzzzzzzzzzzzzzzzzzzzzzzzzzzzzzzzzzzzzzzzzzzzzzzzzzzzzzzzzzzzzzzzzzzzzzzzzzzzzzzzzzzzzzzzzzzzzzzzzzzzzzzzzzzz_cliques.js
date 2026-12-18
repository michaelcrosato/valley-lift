// Round 635: cliques. When three or more crewmates all think highly of each other, they start to close ranks. Once a week the group grows tighter, and everyone outside it (loners aside) feels a little left out and a little cooler toward the group. A pious member makes a point of pulling the loneliest outsider in. You can mix up the work pairs every two weeks: the group grumbles and loosens, and each outsider gets to know one of them.
function clqLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function clqTight(a,b){return(a.rel[b.id]||0)>=40&&(b.rel[a.id]||0)>=40}
function clqFind(ok){ok=ok||clqLive();for(let i=0;i<ok.length;i++)for(let j=i+1;j<ok.length;j++){if(!clqTight(ok[i],ok[j]))continue;
    const g=[ok[i],ok[j]];for(const m of ok)if(!g.includes(m)&&g.every(x=>clqTight(x,m)))g.push(m);if(g.length>=3)return g}return null}
function clqAdj(a,b,n){a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100)}
function clqDay(){if(!CAR)return'none';if((CAR.day||0)%7!==4)return'none';const ok=clqLive();if(ok.length<4)return'none';const g=clqFind(ok);if(!g)return'none';
  bond(g,1);const outs=ok.filter(m=>!g.includes(m)&&m.quirk!=='loner');let invited=null;const p=g.find(m=>m.quirk==='pious');
  if(p&&outs.length){invited=outs.slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0];invited.mood=clamp((invited.mood||0)+2,0,100);clqAdj(invited,p,3);clqAdj(p,invited,3)}
  for(const o of outs){if(o===invited)continue;o.mood=clamp((o.mood||0)-1,0,100);for(const m of g)clqAdj(o,m,-1)}
  const left=outs.filter(o=>o!==invited);if(left.length)radio('m:'+mercName(left[0]),'clq.out',{});return{g,outs,invited}}
function clqReady(){return!!CAR&&(CAR.clqM===undefined||(CAR.day||0)-CAR.clqM>=14)&&!!clqFind()}
function clqMix(){if(!clqReady())return false;const ok=clqLive();const g=clqFind(ok);CAR.clqM=CAR.day||0;
  for(const a of g){a.mood=clamp((a.mood||0)-1,0,100);for(const b of g)if(a!==b)clqAdj(a,b,-3)}
  ok.filter(m=>!g.includes(m)).forEach((o,i)=>{const m=g[i%g.length];clqAdj(o,m,3);clqAdj(m,o,3)});return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.clqD===CAR.day)return;if(CAR.clqD!==undefined)clqDay();CAR.clqD=CAR.day}}
function clqHTML(){if(!CAR)return'';const g=clqFind();if(!g)return'';
  return'<div class="stat">'+th('clq.seen',{count:g.length})+(clqReady()?' '+B(th('clq.mix'),()=>{clqMix();renderUI()},{k:'clqM'}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+clqHTML()}
