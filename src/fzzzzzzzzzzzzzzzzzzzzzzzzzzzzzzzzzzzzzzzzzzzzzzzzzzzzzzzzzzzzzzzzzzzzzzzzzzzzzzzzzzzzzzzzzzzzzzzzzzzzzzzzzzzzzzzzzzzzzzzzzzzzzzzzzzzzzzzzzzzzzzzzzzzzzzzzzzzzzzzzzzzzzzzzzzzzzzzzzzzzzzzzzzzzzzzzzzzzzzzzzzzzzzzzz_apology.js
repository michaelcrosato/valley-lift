// Round 632: apologies. Once a week the crew's worst-matched pair (both thinking poorly of each other) gets a chance to make up. Whichever of the two is more likely to say sorry first goes to the other: a pious crewmate first, then a cook, then a romantic. A hothead or a greedy one never goes first, so two of them stay at odds. A hothead accepts less often, a veteran more often. An accepted apology warms both of them up; a refused one stings the one who tried.
const APO_RANK={pious:4,cook:3,romantic:2};
function apoLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function apoCan(m){return m.quirk!=='hothead'&&m.trait!=='greedy'}
function apoWorst(ok){let best=null,low=-15;for(let i=0;i<ok.length;i++)for(let j=i+1;j<ok.length;j++){const a=ok[i],b=ok[j];const ra=a.rel[b.id]||0,rb=b.rel[a.id]||0;if(ra<=-15&&rb<=-15&&ra+rb<low*2){low=(ra+rb)/2;best=[a,b]}}return best}
function apoDay(rolls){if(!CAR)return'none';if((CAR.day||0)%7!==3)return'none';const ok=apoLive();if(ok.length<2)return'none';
  const p=apoWorst(ok);if(!p)return'none';const [a,b]=p;const cand=[a,b].filter(apoCan).sort((x,y)=>(APO_RANK[y.quirk]||1)-(APO_RANK[x.quirk]||1));
  if(!cand.length)return'stuck';const s=cand[0],o=s===a?b:a;const r=rolls?rolls[0]:Math.random();
  const ch=o.quirk==='hothead'?.4:o.quirk==='veteran'?.8:.7;CAR.apoN=(CAR.apoN||0)+1;
  if(r<ch){for(const[x,y]of[[s,o],[o,s]]){x.rel[y.id]=clamp((x.rel[y.id]||0)+6,-100,100);x.mood=clamp((x.mood||0)+1,0,100)}radio('m:'+mercName(o),'apo.yes',{name:mercName(s)});return{s,o,ok:true}}
  s.mood=clamp((s.mood||0)-1,0,100);s.rel[o.id]=clamp((s.rel[o.id]||0)-2,-100,100);radio('m:'+mercName(s),'apo.no',{name:mercName(o)});return{s,o,ok:false}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.apoD===CAR.day)return;if(CAR.apoD!==undefined)apoDay();CAR.apoD=CAR.day}}
