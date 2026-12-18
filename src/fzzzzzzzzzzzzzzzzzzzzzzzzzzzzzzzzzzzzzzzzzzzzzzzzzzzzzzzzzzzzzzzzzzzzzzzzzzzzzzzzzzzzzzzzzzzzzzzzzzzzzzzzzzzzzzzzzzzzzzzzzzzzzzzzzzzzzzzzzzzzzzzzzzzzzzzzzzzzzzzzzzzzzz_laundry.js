// Round 589: a washing line. Every fourth day the crew do their laundry and hang it out, and clean clothes lift everyone a little. Rain can soak the washing so it waits another day. In winter nothing dries outside, so the wash is hung by the stove, which burns a log from the woodpile; with no logs it waits. A joker may sneak a red sock into the wash and turn someone's shirts pink. After eight days without a wash the hut starts to smell.
function lndLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function lndLine(){if(!CAR||CAR.lnd)return false;if(!canPay(1)){toast(t('lnd.broke'),'bad');return false}CAR.cr-=1;CAR.lnd=1;CAR.lndLast=CAR.day||0;return true}
function lndDay(roll){if(!CAR||!CAR.lnd||!lndLive().length)return'none';const d=(CAR.day||0)-(CAR.lndLast||0);if(d<4)return'none';
  const r=roll==null?Math.random():roll;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};let why='';
  if(seasonOf()==='winter'){if(CAR.wdpAxe&&(CAR.wdp||0)>=1)CAR.wdp--;else why='cold'}else if(r>.85)why='rain';
  if(!why){CAR.lndLast=CAR.day||0;CAR.lndN=(CAR.lndN||0)+1;const L=lndLive();for(const m of L)up(m,1);
    const j=L.find(m=>m.quirk==='joker');const v=j&&L.filter(m=>m!==j).sort((a,b)=>(a.loy||0)-(b.loy||0))[0];
    if(j&&v&&r<.2){up(v,-2);radio('m:'+mercName(v),'lnd.pink',{name:mercName(j)});return'prank'}return'wash'}
  if(d>=8){for(const m of lndLive())up(m,-1);if(CAR.lndSmell===undefined||(CAR.day||0)-CAR.lndSmell>=3){CAR.lndSmell=CAR.day||0;radio('ops','lnd.smell',{})}return'smelly'}
  if(why==='rain'&&CAR.lndRain!==CAR.day){CAR.lndRain=CAR.day;radio('ops','lnd.rain',{})}return why}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.lndD===CAR.day)return;if(CAR.lndD!==undefined)lndDay();CAR.lndD=CAR.day}}
function lndHTML(){if(!CAR||!lndLive().length)return'';if(!CAR.lnd)return'<div class="stat">'+th('lnd.title')+' '+B(th('lnd.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{lndLine();renderUI()},{k:'lndbuy'})+'</div>';
  const d=(CAR.day||0)-(CAR.lndLast||0);return'<div class="stat">'+th(d>=8?'lnd.overdue':'lnd.have',{count:d})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+lndHTML()}
