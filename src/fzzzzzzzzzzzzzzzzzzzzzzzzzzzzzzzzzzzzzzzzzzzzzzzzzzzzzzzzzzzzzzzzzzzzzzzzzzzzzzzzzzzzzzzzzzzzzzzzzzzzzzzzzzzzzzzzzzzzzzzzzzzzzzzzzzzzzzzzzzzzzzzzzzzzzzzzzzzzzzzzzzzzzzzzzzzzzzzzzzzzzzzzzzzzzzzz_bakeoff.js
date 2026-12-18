// Round 615: the season bake-off. Once the oven is built, the crew hold a baking contest in the middle of every season, using two loads of flour. Up to three bakers enter (any cook, then the cheeriest), and the rest of the crew judge by eating. A cook has the edge and a hothead tends to rush it. The winner is proud for days, the judges eat well, and a greedy baker who loses sulks.
function bkoLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function bkoScore(m,r){return r*10+(m.quirk==='cook'?4:0)+(m.trait==='sharp'?1:0)-(m.quirk==='hothead'?1:0)}
function bkoDay(rolls){if(!CAR||!CAR.ovn)return'none';const d=CAR.day||0;if(d%SLEN!==7)return'none';if(CAR.bkoLast===d)return'none';
  const ok=bkoLive().filter(m=>m.st==='ok');if(ok.length<3)return'none';if((CAR.ovnF||0)<2){CAR.bkoLast=d;return'noflour'}
  const ent=ok.filter(m=>m.quirk==='cook').concat(ok.filter(m=>m.quirk!=='cook').sort((a,b)=>(b.mood||0)-(a.mood||0))).slice(0,Math.min(3,ok.length-1));
  const judges=ok.filter(m=>!ent.includes(m));CAR.bkoLast=d;CAR.ovnF-=2;let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const sc=ent.map(m=>({m,s:bkoScore(m,R())})).sort((a,b)=>b.s-a.s);const w=sc[0].m;
  w.mood=clamp((w.mood||0)+4,0,100);w.hist&&w.hist.push({d,k:'hist.bakeoff'});w.bko=(w.bko||0)+1;
  for(const x of sc.slice(1)){const m=x.m;m.mood=clamp((m.mood||0)+(m.trait==='greedy'?-2:1),0,100)}
  for(const j of judges)j.mood=clamp((j.mood||0)+2,0,100);bond(ok,1);CAR.bkoN=(CAR.bkoN||0)+1;radio('m:'+mercName(w),'bko.won',{});return w}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bkoD===CAR.day)return;if(CAR.bkoD!==undefined)bkoDay();CAR.bkoD=CAR.day}}
function bkoHTML(){if(!CAR||!CAR.ovn||bkoLive().length<3)return'';const d=(CAR.day||0)%SLEN,left=(7-d+SLEN)%SLEN;
  return'<div class="stat">'+(left?th('bko.soon',{count:left}):th('bko.today'))+(CAR.bkoN?' '+th('bko.held',{count:CAR.bkoN}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+bkoHTML()}
