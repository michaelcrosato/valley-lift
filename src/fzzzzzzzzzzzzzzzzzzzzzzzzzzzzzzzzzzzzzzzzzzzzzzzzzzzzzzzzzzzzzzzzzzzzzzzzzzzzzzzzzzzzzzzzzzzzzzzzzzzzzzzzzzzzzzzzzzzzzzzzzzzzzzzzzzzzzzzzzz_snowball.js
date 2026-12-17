// Snowball fights: in winter, a good fall of snow turns the yard into a battlefield. Jokers and quick hands love it, the old hands grumble and join in anyway, and someone always ends up with snow down their collar and a sniffle.
const SNB_GAP=4,SNB_COLD=.2;
function snbLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function snbReady(){return!!CAR&&seasonOf()==='winter'&&snbLive().length>=2&&(CAR.day||0)-(CAR.snbLast??-SNB_GAP)>=SNB_GAP}
function snbGo(withPilot,roll){if(!snbReady())return'none';const L=snbLive();CAR.snbLast=CAR.day||0;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  for(const m of L)up(m,(m.quirk==='joker'||m.trait==='swift'?2:1)-(m.quirk==='veteran'||m.quirk==='pious'?1:0));
  if(withPilot)for(const m of L){up(m,1);m.loy=clamp((m.loy||0)+1,0,100)}
  let out='fun';if((roll===undefined?Math.random():roll)<SNB_COLD){const c=L.filter(m=>m.trait!=='tough').sort((a,b)=>(a.mood||0)-(b.mood||0))[0];if(c&&typeof clCatch==='function'&&clCatch(c)){CAR.snbSniff=c.id;out='sniffle'}}
  CAR.snbN=(CAR.snbN||0)+1;radio(withPilot?'pilot':'m:'+mercName(L[0]),withPilot?'pilot.snb_pilot':'snb.fun',{});return out}
function snbHTML(){if(!snbReady())return'';return'<div class="stat">'+th('snb.title')+' '+B(th('snb.go'),()=>{snbGo(false);renderUI()},{k:'snbgo'})+' '+B(th('snb.join'),()=>{snbGo(true);renderUI()},{k:'snbjoin'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+snbHTML()}
