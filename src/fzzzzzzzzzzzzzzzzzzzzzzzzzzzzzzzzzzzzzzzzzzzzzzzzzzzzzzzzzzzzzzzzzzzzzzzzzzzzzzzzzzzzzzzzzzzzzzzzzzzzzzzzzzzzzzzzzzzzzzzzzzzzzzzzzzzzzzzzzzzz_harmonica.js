// Round 553: a harmonica. One crew member takes it up. Practice is rough on the ears at first, and loners and hotheads grumble. Once the player gets good, there are tunes after supper, and homesick crew feel it most. If the player dies, the harmonica waits for someone new.
function hrmLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function hrmPlayer(){if(!CAR||!CAR.hrmId)return null;const p=hrmLive().find(m=>m.id===CAR.hrmId);if(!p){CAR.hrmId=null;CAR.hrmSkill=0}return p||null}
function hrmPick(){const L=hrmLive();return L.find(m=>m.quirk==='romantic'||m.quirk==='storyteller'||m.quirk==='homesick')||L.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function hrmBuy(){if(!CAR||CAR.hrmHave)return false;if(!canPay(3)){toast(t('hrm.broke'),'bad');return false}CAR.cr-=3;CAR.hrmHave=true;CAR.hrmSkill=0;CAR.hrmId=null;return true}
function hrmTake(m){if(!CAR||!CAR.hrmHave||!m||m.st==='dead'||hrmPlayer())return false;CAR.hrmId=m.id;CAR.hrmSkill=0;radio('m:'+mercName(m),'hrm.take',{});return true}
function hrmPlay(){const p=hrmPlayer();if(!p)return'none';const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  if((CAR.hrmSkill||0)<5){CAR.hrmSkill=(CAR.hrmSkill||0)+((p.quirk==='romantic'||p.quirk==='storyteller')?2:1);up(p,1);
    for(const m of hrmLive())if(m!==p&&(m.quirk==='loner'||m.quirk==='hothead'))up(m,-1);
    if(CAR.hrmSkill>=5){radio('m:'+mercName(p),'hrm.good',{});return'learned'}return'practice'}
  for(const m of hrmLive())up(m,m.quirk==='homesick'?2:1);radio('pilot','pilot.hrm_tune',{name:mercName(p)});return'tune'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hrmD===CAR.day)return;if(CAR.hrmD!==undefined&&(CAR.day%2===0))hrmPlay();CAR.hrmD=CAR.day}}
function hrmHTML(){if(!CAR)return'';if(!CAR.hrmHave)return'<div class="stat">'+th('hrm.title')+' '+B(th('hrm.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{hrmBuy();renderUI()},{k:'hrmbuy'})+'</div>';
  const p=hrmPlayer();if(!p){const c=hrmPick();return'<div class="stat">'+th('hrm.idle')+(c?' '+B(th('hrm.give',{name:mercName(c)}),()=>{hrmTake(c);renderUI()},{k:'hrmgive'}):'')+'</div>'}
  return'<div class="stat">'+th((CAR.hrmSkill||0)>=5?'hrm.plays':'hrm.learning',{name:mercName(p)})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hrmHTML()}
// Round 554: song requests. Once the player is good, the pilot can ask for a song every few days. A jig lifts swift crew and jokers, a hymn lifts the pious, a homesick song lifts the homesick but makes a hothead restless. A death in camp brings a lament the next evening, which everyone needs.
function hrmCanAsk(){return!!hrmPlayer()&&(CAR.hrmSkill||0)>=5&&(CAR.hrmAsk===undefined||(CAR.day||0)-CAR.hrmAsk>=3)}
function hrmRequest(kind){if(!hrmCanAsk())return'none';const p=hrmPlayer();CAR.hrmAsk=CAR.day||0;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const L=hrmLive();
  for(const m of L){let n=0;if(kind==='jig')n=(m.trait==='swift'||m.quirk==='joker')?3:1;else if(kind==='hymn')n=m.quirk==='pious'?3:(m.quirk==='hothead'?0:1);
    else n=m.quirk==='homesick'?3:(m.quirk==='hothead'?-1:1);up(m,n)}
  p.loy=(p.loy||0)+1;radio('m:'+mercName(p),'hrm.req_'+kind,{});return kind}
{const md=mercDies;mercDies=function(m,why){const r=md.apply(this,arguments);if(CAR&&CAR.hrmId&&m&&m.id!==CAR.hrmId&&(CAR.hrmSkill||0)>=5)CAR.hrmLament=true;return r}}
function hrmLamentPlay(){if(!CAR||!CAR.hrmLament)return'';const p=hrmPlayer();delete CAR.hrmLament;if(!p)return'';for(const m of hrmLive())m.mood=clamp((m.mood||0)+2,0,100);radio('pilot','pilot.hrm_lament',{name:mercName(p)});return'lament'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hrmLD===CAR.day)return;CAR.hrmLD=CAR.day;hrmLamentPlay()}}
{const oh=hrmHTML;hrmHTML=function(){let s=oh();if(!hrmCanAsk())return s;
  return s+'<div class="stat">'+th('hrm.ask')+' '+['jig','hymn','home'].map(k=>B(th('hrm.k_'+k),()=>{hrmRequest(k);renderUI()},{k:'hrmk'+k})).join(' ')+'</div>'}}
