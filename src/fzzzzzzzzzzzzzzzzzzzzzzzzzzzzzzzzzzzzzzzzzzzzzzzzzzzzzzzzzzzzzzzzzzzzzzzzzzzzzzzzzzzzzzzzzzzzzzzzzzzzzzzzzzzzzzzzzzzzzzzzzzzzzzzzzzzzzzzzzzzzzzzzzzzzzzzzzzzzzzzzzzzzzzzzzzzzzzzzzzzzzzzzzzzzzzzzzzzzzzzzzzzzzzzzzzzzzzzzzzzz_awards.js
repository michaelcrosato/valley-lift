// Round 643: the year-end crew awards. Near the end of every winter the crew throw a mock awards night. Best Mates goes to the two who think most of each other. Most Improved goes to whoever's mood has climbed furthest since last year's awards. Grumbler of the Year goes to the gloomiest: a joker or hothead takes it in good humour, a loner shrugs, anyone else is stung. Everyone gets a small lift from the evening itself.
function awdLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function awdUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function awdDay(){if(!CAR)return'none';const d=CAR.day||0;if(d%60!==58)return'none';const ok=awdLive();if(ok.length<3)return'none';const res={};
  let bp=null,bv=29;for(let i=0;i<ok.length;i++)for(let j=i+1;j<ok.length;j++){const v=Math.min(ok[i].rel[ok[j].id]||0,ok[j].rel[ok[i].id]||0);if(v>bv){bv=v;bp=[ok[i],ok[j]]}}
  const imp=ok.filter(m=>m.awdM!==undefined).sort((a,b)=>((b.mood||0)-b.awdM)-((a.mood||0)-a.awdM))[0];
  const grum=ok.slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0];
  for(const m of ok)awdUp(m,1);
  if(bp){for(const m of bp){awdUp(m,2);(m.hist=m.hist||[]).push({d,k:'hist.awd_mates'})}res.mates=bp}
  if(imp&&(imp.mood||0)-imp.awdM>0){awdUp(imp,2);res.imp=imp}
  if(grum.quirk==='joker'||grum.quirk==='hothead')awdUp(grum,1);else if(grum.quirk!=='loner')awdUp(grum,-2);res.grum=grum;
  for(const m of ok)m.awdM=m.mood||0;radio('ops','awd.night',{name:mercName(grum)});return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.awdD===CAR.day)return;if(CAR.awdD!==undefined)awdDay();CAR.awdD=CAR.day}}
