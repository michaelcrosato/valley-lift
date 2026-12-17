// Round 588: an axe and a woodpile. Outside winter, every other day someone splits logs: the toughest crew member first, then a hothead who likes the chance to let off steam, then whoever is in the best mood. A tough splitter stacks more, and anyone else can slip and hurt themselves. In winter the stove burns one log a day, and when the pile runs out the crew are cold and grumpy. Logs can be bought in town for a price.
function wdpLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function wdpAxe(){if(!CAR||CAR.wdpAxe)return false;if(!canPay(2)){toast(t('wdp.broke'),'bad');return false}CAR.cr-=2;CAR.wdpAxe=1;CAR.wdp=CAR.wdp||0;return true}
function wdpBuy(){if(!CAR||!CAR.wdpAxe||(CAR.wdp||0)>=30)return false;if(!canPay(1)){toast(t('wdp.broke'),'bad');return false}CAR.cr-=1;CAR.wdp=Math.min(30,(CAR.wdp||0)+5);return true}
function wdpSplitter(){const ok=wdpLive().filter(m=>m.st==='ok');return ok.find(m=>m.trait==='tough')||ok.find(m=>m.quirk==='hothead')||ok.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function wdpDay(roll){if(!CAR||!CAR.wdpAxe||!wdpLive().length)return'none';const r=roll==null?Math.random():roll;
  if(seasonOf()==='winter'){if((CAR.wdp||0)>=1){CAR.wdp--;return'warm'}
    for(const m of wdpLive())m.mood=clamp((m.mood||0)-1,0,100);if(CAR.wdpCold===undefined||(CAR.day||0)-CAR.wdpCold>=3){CAR.wdpCold=CAR.day||0;radio('ops','wdp.cold',{})}return'cold'}
  if(CAR.wdpLast!==undefined&&(CAR.day||0)-CAR.wdpLast<2)return'none';const s=wdpSplitter();if(!s)return'none';CAR.wdpLast=CAR.day||0;
  if(s.trait!=='tough'&&r<.03){s.st='hurt';s.hp=Math.min(s.hp||100,70);s.hurtT=0;radio('m:'+mercName(s),'wdp.slip',{});return'hurt'}
  if((CAR.wdp||0)>=30)return'full';CAR.wdp=Math.min(30,(CAR.wdp||0)+(s.trait==='tough'?3:2));if(s.quirk==='hothead')s.mood=clamp((s.mood||0)+2,0,100);return'chop'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.wdpD===CAR.day)return;if(CAR.wdpD!==undefined)wdpDay();CAR.wdpD=CAR.day}}
function wdpHTML(){if(!CAR||!wdpLive().length)return'';if(!CAR.wdpAxe)return'<div class="stat">'+th('wdp.title')+' '+B(th('wdp.axe')+' '+t('ui.cr',{cr:nf(2)}),()=>{wdpAxe();renderUI()},{k:'wdpaxe'})+'</div>';
  let h='<div class="stat">'+th('wdp.have',{count:CAR.wdp||0});if((CAR.wdp||0)<30)h+=' '+B(th('wdp.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{wdpBuy();renderUI()},{k:'wdpbuy'});
  if(seasonOf()==='winter'&&!(CAR.wdp||0))h+=' '+th('wdp.empty');return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+wdpHTML()}
