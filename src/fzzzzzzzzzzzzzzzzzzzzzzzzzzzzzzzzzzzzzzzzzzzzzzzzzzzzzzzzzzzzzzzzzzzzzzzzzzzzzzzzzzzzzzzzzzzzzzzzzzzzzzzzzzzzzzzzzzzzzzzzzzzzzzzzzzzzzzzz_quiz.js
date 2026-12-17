// Quiz night: you read questions off the back of old ration labels while two teams argue over the answers. Sharp minds and long memories carry a team. The losing hotheads demand a recount.
const QZN_GAP=12;
function qznLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function qznReady(){return!!CAR&&qznLive().length>=4&&(CAR.day||0)-(CAR.qznLast??-QZN_GAP)>=QZN_GAP}
function qznBrain(m){return(m.trait==='sharp'?2:0)+(m.quirk==='storyteller'||m.quirk==='veteran'?1:0)+((CAR.libN||0)>0&&libReader(m)?1:0)}
function qznTeams(){const L=qznLive().slice().sort((a,b)=>qznBrain(b)-qznBrain(a)||(a.id<b.id?-1:1));const A=[],B=[];L.forEach((m,i)=>((i%4===0||i%4===3)?A:B).push(m));return[A,B]}
function qznGo(rA,rB){if(!qznReady())return'none';const[A,Bt]=qznTeams();const sc=(T,r)=>T.reduce((s,m)=>s+qznBrain(m),0)+(r===undefined?Math.random()*3:r);
  const a=sc(A,rA),b=sc(Bt,rB);CAR.qznLast=CAR.day||0;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  if(Math.abs(a-b)<.001){for(const m of A.concat(Bt))up(m,1);CAR.qznLastRes='tie';radio('pilot','pilot.qzn_tie',{});return'tie'}
  const W=a>b?A:Bt,Lo=a>b?Bt:A;for(const m of W)up(m,2);for(const m of Lo)if(m.quirk==='hothead')up(m,-1);
  for(const m of W)m.qznWins=(m.qznWins||0)+1;CAR.qznLastRes=W.map(m=>m.id);radio('m:'+mercName(W[0]),'qzn.won',{});return a>b?'A':'B'}
function qznHTML(){if(!qznReady())return'';const[A,Bt]=qznTeams();return'<div class="stat">'+th('qzn.title')+'<br>'+th('qzn.teams',{a:A.map(mercName).join(', '),b:Bt.map(mercName).join(', ')})+' '+B(th('qzn.go'),()=>{qznGo();renderUI()},{k:'qzngo'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+qznHTML()}
// Round 547: a gambler on the winning team is sometimes caught reading answers off a sleeve, and the other team gets the win instead. A team with the same core that wins twice running crows about its streak.
const QZN_CHEAT=.25;
{const og=qznGo;qznGo=function(rA,rB,rC){const T=qznReady()?qznTeams():null;const prev=CAR&&CAR.qznLastRes;const r=og(rA,rB);if(!T||(r!=='A'&&r!=='B'))return r;
  const W=r==='A'?T[0]:T[1],Lo=r==='A'?T[1]:T[0];const g=W.find(m=>m.quirk==='gambler');
  if(g&&(rC===undefined?Math.random():rC)<QZN_CHEAT){for(const m of W){m.mood=clamp((m.mood||0)-2,0,100);m.qznWins=Math.max(0,(m.qznWins||0)-1)}g.mood=clamp((g.mood||0)-1,0,100);
    for(const m of Lo){m.mood=clamp((m.mood||0)+2+(m.quirk==='hothead'?1:0),0,100);m.qznWins=(m.qznWins||0)+1}CAR.qznLastRes=Lo.map(m=>m.id);CAR.qznCheat=(CAR.qznCheat||0)+1;radio('m:'+mercName(g),'qzn.caught',{});return'cheat'}
  if(Array.isArray(prev)&&W.filter(m=>prev.includes(m.id)).length*2>=W.length){for(const m of W)m.mood=clamp((m.mood||0)+1,0,100);CAR.qznStreak=(CAR.qznStreak||1)+1;radio('m:'+mercName(W[0]),'qzn.streak',{})}else CAR.qznStreak=1;return r}}
