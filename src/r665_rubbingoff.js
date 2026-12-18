// Round 665: habits rubbing off. Every couple of weeks, two crewmates who are very close may find one has picked up the other's way of being: a joker's sense of humour, a cook's love of feeding people, a storyteller's way with a yarn, or a pious crewmate's quiet faith. It only happens once per person, and never to a veteran set in their ways or to someone who is homesick. The change sticks and shows in their history.
const RBO_Q=['joker','cook','storyteller','pious'];
function rboLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function rboDay(rolls){if(!CAR)return'none';if((CAR.day||0)%15!==4)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const L=rboLive();
  for(const a of L){if(a.rboFrom||a.quirk==='veteran'||a.quirk==='homesick')continue;
    for(const b of L){if(b===a||!RBO_Q.includes(b.quirk)||b.quirk===a.quirk)continue;if((a.rel[b.id]||0)<60||(b.rel[a.id]||0)<60)continue;
      if(R()>=.3)continue;const old=a.quirk;a.quirk=b.quirk;a.rboFrom={q:old,by:b.id};(a.hist=a.hist||[]).push({d:CAR.day||0,k:'hist.rbo_'+b.quirk,v:{name:mercName(b)}});
      CAR.rboN=(CAR.rboN||0)+1;radio('m:'+mercName(b),'rbo.'+b.quirk,{name:mercName(a)});return{a,b,old}}}
  return'none'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rboD===CAR.day)return;if(CAR.rboD!==undefined)rboDay();CAR.rboD=CAR.day}}
function rboHTML(){if(!CAR||!CAR.rboN)return'';return'<div class="stat">'+th('rbo.n',{count:CAR.rboN})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+rboHTML()}
