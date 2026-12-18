// Round 599: a stall at the town's weekly market. Once a week a crew member takes whatever the base has spare: vegetables from the garden, eggs from the coop by the half dozen, and logs from a woodpile of more than twenty. A storyteller or a joker talks the price up. The seller enjoys the day out, but a greedy seller may keep a credit for themselves.
function mktLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function mktStall(){if(!CAR||CAR.mkt)return false;if(!canPay(2)){toast(t('mkt.broke'),'bad');return false}CAR.cr-=2;CAR.mkt={n:0,earn:0};return true}
function mktSeller(){const ok=mktLive().filter(m=>m.st==='ok');return ok.find(m=>m.quirk==='storyteller')||ok.find(m=>m.quirk==='joker')||ok.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function mktDay(roll){const M=CAR&&CAR.mkt;if(!M)return'none';if(M.last!==undefined&&(CAR.day||0)-M.last<7)return'none';const s=mktSeller();if(!s)return'none';
  let v=0;const veg=CAR.gdnSpare||0;if(veg){v+=veg*4;CAR.gdnSpare=0}const dz=Math.floor((CAR.henEggs||0)/6);if(dz){v+=dz;CAR.henEggs-=dz*6}
  if(CAR.wdpAxe&&(CAR.wdp||0)>20){const lg=CAR.wdp-20;v+=Math.floor(lg/5);CAR.wdp-=lg-lg%5}
  M.last=CAR.day||0;if(!v){radio('m:'+mercName(s),'mkt.empty',{});return'empty'}
  if(s.quirk==='storyteller'||s.quirk==='joker')v=Math.round(v*1.25);s.mood=clamp((s.mood||0)+2,0,100);
  const r=roll==null?Math.random():roll;let kept=0;if(s.trait==='greedy'&&r<.3&&v>1){kept=1;v--}
  CAR.cr+=v;M.n++;M.earn+=v;radio('m:'+mercName(s),kept?'mkt.short':'mkt.sold',{cr:v});return kept?'short':'sold'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mktD===CAR.day)return;if(CAR.mktD!==undefined)mktDay();CAR.mktD=CAR.day}}
function mktHTML(){if(!CAR||!mktLive().length)return'';const M=CAR.mkt;if(!M)return'<div class="stat">'+th('mkt.title')+' '+B(th('mkt.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{mktStall();renderUI()},{k:'mktbuy'})+'</div>';
  return'<div class="stat">'+th('mkt.have',{count:M.n,cr:nf(M.earn)})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mktHTML()}
