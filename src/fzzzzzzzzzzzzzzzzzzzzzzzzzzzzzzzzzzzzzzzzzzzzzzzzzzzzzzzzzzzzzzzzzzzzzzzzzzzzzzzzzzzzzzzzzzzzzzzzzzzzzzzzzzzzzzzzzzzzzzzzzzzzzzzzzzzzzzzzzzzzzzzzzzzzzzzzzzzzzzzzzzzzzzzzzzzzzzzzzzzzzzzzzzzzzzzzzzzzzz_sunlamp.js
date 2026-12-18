// Round 621: winter gloom. The short dark days get to some of the crew: the homesick, the romantics and the pious feel it most, and every third winter day they sink a little. A sun lamp in the common room helps. It has room for two people a morning, and it goes to whoever feels the gloom and is lowest, who brighten up and skip that day's slide. The bulb wears out after thirty sittings and a new one is cheap.
const SLP_DARK=m=>m.quirk==='homesick'||m.quirk==='romantic'||m.quirk==='pious';
function slpLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function slpBuy(){if(!CAR||CAR.slp)return false;if(!canPay(3)){toast(t('slp.broke'),'bad');return false}CAR.cr-=3;CAR.slp={bulb:30,used:0};return true}
function slpBulb(){const L=CAR&&CAR.slp;if(!L||L.bulb>0)return false;if(!canPay(1)){toast(t('slp.broke'),'bad');return false}CAR.cr-=1;L.bulb=30;return true}
function slpDay(){if(!CAR||seasonOf()!=='winter')return'none';const ok=slpLive();if(!ok.length)return'none';const L=CAR.slp;const lit=[];
  if(L&&L.bulb>0){for(const m of ok.filter(SLP_DARK).sort((a,b)=>(a.mood||0)-(b.mood||0)).slice(0,2)){if(L.bulb<=0)break;L.bulb--;L.used++;m.mood=clamp((m.mood||0)+1,0,100);lit.push(m)}
    if(L.bulb<=0){const m=lit[0]||ok[0];radio('m:'+mercName(m),'slp.dead',{})}}
  let sank=0;if((CAR.day||0)%3===0)for(const m of ok)if(SLP_DARK(m)&&!lit.includes(m)){m.mood=clamp((m.mood||0)-1,0,100);sank++}
  return{lit:lit.length,sank}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.slpD===CAR.day)return;if(CAR.slpD!==undefined)slpDay();CAR.slpD=CAR.day}}
function slpHTML(){if(!CAR||seasonOf()!=='winter'||!slpLive().some(SLP_DARK))return'';const L=CAR.slp;
  if(!L)return'<div class="stat">'+th('slp.title')+' '+B(th('slp.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{slpBuy();renderUI()},{k:'slpbuy'})+'</div>';
  if(L.bulb<=0)return'<div class="stat">'+th('slp.out')+' '+B(th('slp.fix')+' '+t('ui.cr',{cr:nf(1)}),()=>{slpBulb();renderUI()},{k:'slpfix'})+'</div>';
  return'<div class="stat">'+th('slp.have',{count:L.bulb})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+slpHTML()}
