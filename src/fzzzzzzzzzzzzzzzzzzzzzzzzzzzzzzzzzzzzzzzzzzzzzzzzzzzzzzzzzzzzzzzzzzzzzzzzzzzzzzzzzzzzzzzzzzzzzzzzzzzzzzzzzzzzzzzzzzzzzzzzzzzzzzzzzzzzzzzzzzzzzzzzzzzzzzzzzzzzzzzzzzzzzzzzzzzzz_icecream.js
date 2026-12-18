// Round 596: a hand-cranked ice cream churn for the hot months. Every fourth day in summer the crew make a batch. It takes two eggs from the hen coop if there are any, or a credit's worth of cream from town if not. Everyone gets a bowl, it tastes better with a cook in charge, and the homesick crew member is reminded of summers back home. Whoever has the most patience turns the crank, a tough crew member if there is one.
function icmLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function icmBuy(){if(!CAR||CAR.icm)return false;if(!canPay(2)){toast(t('icm.broke'),'bad');return false}CAR.cr-=2;CAR.icm={n:0};return true}
function icmDay(){const I=CAR&&CAR.icm;if(!I||seasonOf()!=='summer')return'none';if(I.last!==undefined&&(CAR.day||0)-I.last<4)return'none';const L=icmLive().filter(m=>m.st!=='hurt');if(!L.length)return'none';
  let src;if((CAR.henEggs||0)>=2){CAR.henEggs-=2;src='eggs'}else if(canPay(1)){CAR.cr-=1;src='cream'}else return'broke';I.last=CAR.day||0;I.n++;
  const cook=L.some(m=>m.quirk==='cook');for(const m of L)m.mood=clamp((m.mood||0)+2+(cook?1:0)+(m.quirk==='homesick'?1:0),0,100);
  const k=L.find(m=>m.trait==='tough')||L[0];radio('m:'+mercName(k),cook?'icm.cook':'icm.batch',{});return src}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.icmD===CAR.day)return;if(CAR.icmD!==undefined)icmDay();CAR.icmD=CAR.day}}
function icmHTML(){if(!CAR||!icmLive().length)return'';const I=CAR.icm;if(!I)return'<div class="stat">'+th('icm.title')+' '+B(th('icm.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{icmBuy();renderUI()},{k:'icmbuy'})+'</div>';
  return'<div class="stat">'+th(seasonOf()==='summer'?'icm.summer':'icm.wait')+(I.n?' '+th('icm.count',{count:I.n}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+icmHTML()}
