// Round 625: cabin fever. In winter the crew spend long evenings indoors, and what keeps them sane is how much the base has to do: dominoes, ping-pong, dice, a jigsaw, books, films, hammocks, the sauna, the gym, the wireless, the good armchair, the carpenter's bench, the harmonica, model kits, the potter's wheel and the blackboard all count. Every fourth winter day the crew take stock. With eight or more things to do they're content; with three or fewer they go stir-crazy, the hotheads worst of all, though the loners never mind.
const CFV_KEYS=['dmnSet','ppg','ttg','pzlHave','libN','mov','hmkN','sau','gym','srl','acr','cpn','hrmHave','mdlKit','pty','lsn'];
function cfvLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function cfvScore(){return CAR?CFV_KEYS.filter(k=>CAR[k]).length:0}
function cfvTier(){const n=cfvScore();return n>=8?'busy':n<=3?'bored':'fine'}
function cfvDay(){if(!CAR||seasonOf()!=='winter')return'none';const d=CAR.day||0;if(d%4)return'none';const ok=cfvLive();if(!ok.length)return'none';const tier=cfvTier();
  for(const m of ok){if(tier==='busy')m.mood=clamp((m.mood||0)+1,0,100);else if(tier==='bored'&&m.quirk!=='loner')m.mood=clamp((m.mood||0)-(m.quirk==='hothead'?2:1),0,100)}
  const y=Math.floor(d/(SLEN*4));if(tier!=='fine'&&CAR.cfvY!==y){CAR.cfvY=y;const m=ok.find(x=>x.quirk!=='loner')||ok[0];radio('m:'+mercName(m),'cfv.'+tier,{})}
  return tier}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.cfvD===CAR.day)return;if(CAR.cfvD!==undefined)cfvDay();CAR.cfvD=CAR.day}}
function cfvHTML(){if(!CAR||seasonOf()!=='winter'||!cfvLive().length)return'';return'<div class="stat">'+th('cfv.count',{count:cfvScore()})+' '+th('cfv.tier_'+cfvTier())+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+cfvHTML()}
