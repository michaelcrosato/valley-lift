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
// Round 551: once a winter the crew build a snowman in someone's likeness, with a flight cap and a pinecone nose. Most are flattered. A hothead is not. When the thaw comes, the snowman goes, and the camp says a few words.
function snbYear(d){return Math.floor((d==null?(CAR.day||0):d)/(SLEN*4))}
function snbManReady(){return!!CAR&&seasonOf()==='winter'&&snbLive().length>=2&&CAR.snbManYr!==snbYear()&&!CAR.snbMan}
function snbMan(target){if(!snbManReady())return'none';const L=snbLive();const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};CAR.snbManYr=snbYear();
  if(!target){for(const m of L)up(m,1);CAR.snbMan={id:'pilot',d:CAR.day||0};radio('pilot','pilot.snb_man_me',{});return'pilot'}
  if(target.st==='dead')return'none';CAR.snbMan={id:target.id,d:CAR.day||0,nm:mercName(target)};
  if(target.quirk==='hothead'){up(target,-1);for(const m of L)if(m!==target)up(m,1);radio('m:'+mercName(target),'snb.man_cross',{});return'cross'}
  up(target,2);for(const m of L)up(m,1);radio('m:'+mercName(target),'snb.man_proud',{});return'proud'}
function snbThaw(){if(!CAR||!CAR.snbMan||seasonOf()==='winter')return'';const s=CAR.snbMan;delete CAR.snbMan;for(const m of snbLive())if(m.quirk==='storyteller'||m.quirk==='romantic')m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.snb_thaw',{});return'thaw'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.snbD===CAR.day)return;CAR.snbD=CAR.day;snbThaw()}}
{const oh=snbHTML;snbHTML=function(){let s=oh();if(!snbManReady())return s;const L=snbLive();const pick=L.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0];
  return s+'<div class="stat">'+th('snb.man')+' '+B(th('snb.man_me'),()=>{snbMan(null);renderUI()},{k:'snbmme'})+(pick?' '+B(th('snb.man_of',{name:mercName(pick)}),()=>{snbMan(pick);renderUI()},{k:'snbmof'}):'')+'</div>'}}
