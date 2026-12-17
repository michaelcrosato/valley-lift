// Round 552: a toboggan for the hill behind the hangar. In winter the crew go sledding every few days. Swift and joking crew love it most. Now and then a hothead or a daredevil steers it into a drift, and three crashes break the toboggan.
function sldLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function sldReady(){return!!CAR&&!!CAR.sldHave&&seasonOf()==='winter'&&sldLive().length>=2&&(CAR.sldLast===undefined||(CAR.day||0)-CAR.sldLast>=3)}
function sldBuy(){if(!CAR||CAR.sldHave)return false;if(!canPay(4)){toast(t('sld.broke'),'bad');return false}CAR.cr-=4;CAR.sldHave=true;CAR.sldWear=0;radio('pilot','pilot.sld_built',{});return true}
function sldRun(roll){if(!sldReady())return'none';const L=sldLive();CAR.sldLast=CAR.day||0;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  for(const m of L)up(m,(m.trait==='swift'||m.quirk==='joker')?2:1);
  if((roll==null?Math.random():roll)<.15){const d=L.find(m=>m.quirk==='hothead')||L.find(m=>m.trait==='swift')||L[0];up(d,-2);CAR.sldWear=(CAR.sldWear||0)+1;
    if(CAR.sldWear>=3){CAR.sldHave=false;radio('m:'+mercName(d),'sld.broke_it',{});return'broken'}radio('m:'+mercName(d),'sld.crash',{});return'crash'}
  radio('pilot','pilot.sld_run',{});return'ride'}
function sldDaily(){if(sldReady())sldRun()}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.sldD===CAR.day)return;if(CAR.sldD!==undefined)sldDaily();CAR.sldD=CAR.day}}
function sldHTML(){if(!CAR)return'';if(!CAR.sldHave)return'<div class="stat">'+th('sld.title')+' '+B(th('sld.buy')+' '+t('ui.cr',{cr:nf(4)}),()=>{sldBuy();renderUI()},{k:'sldbuy'})+'</div>';
  return'<div class="stat">'+th('sld.have',{count:3-(CAR.sldWear||0)})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+sldHTML()}
