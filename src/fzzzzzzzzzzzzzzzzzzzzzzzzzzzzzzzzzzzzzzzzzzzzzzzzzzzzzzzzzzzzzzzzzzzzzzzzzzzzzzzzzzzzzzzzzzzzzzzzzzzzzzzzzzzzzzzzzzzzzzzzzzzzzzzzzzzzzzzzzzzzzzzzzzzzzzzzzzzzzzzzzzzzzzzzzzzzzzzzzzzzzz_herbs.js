// Round 605: the herb bed. Outside winter it gives a bundle of herbs every four days, two when a pious or homesick crew member tends it. Each day the bundles go where they help most: herbal tea for a crew member with a cold, which cuts the cold short, then a poultice for the worst hurt. Dried bundles keep through the winter, up to six.
function hrbLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function hrbBuy(){if(!CAR||CAR.hrb)return false;if(!canPay(2)){toast(t('hrb.broke'),'bad');return false}CAR.cr-=2;CAR.hrb={b:0,used:0};return true}
function hrbTender(){const ok=hrbLive().filter(m=>m.st==='ok');return ok.find(m=>m.quirk==='pious')||ok.find(m=>m.quirk==='homesick')||null}
function hrbGrow(){const H=CAR&&CAR.hrb;if(!H||seasonOf()==='winter')return 0;if(H.last!==undefined&&(CAR.day||0)-H.last<4)return 0;H.last=CAR.day||0;
  const n=Math.min(hrbTender()?2:1,6-H.b);H.b+=n;return n}
function hrbUse(){const H=CAR&&CAR.hrb;if(!H)return 0;let u=0;const live=hrbLive();
  const sick=live.filter(m=>(m.clSick||0)>1).sort((a,b)=>(b.clSick||0)-(a.clSick||0))[0];
  if(sick&&H.b>0){H.b--;u++;sick.clSick--;sick.mood=clamp((sick.mood||0)+1,0,100)}
  const hurt=live.filter(m=>m.st==='hurt').sort((a,b)=>(a.hp||0)-(b.hp||0))[0];
  if(hurt&&H.b>0){H.b--;u++;hurt.hp=Math.min(99,(hurt.hp||0)+5)}
  H.used+=u;return u}
function hrbDay(){if(!CAR||!CAR.hrb)return'none';const g=hrbGrow(),u=hrbUse();return u?'used':g?'grew':'none'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hrbD===CAR.day)return;if(CAR.hrbD!==undefined)hrbDay();CAR.hrbD=CAR.day}}
function hrbHTML(){if(!CAR||!hrbLive().length)return'';const H=CAR.hrb;
  if(!H)return'<div class="stat">'+th('hrb.title')+' '+B(th('hrb.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{hrbBuy();renderUI()},{k:'hrbbuy'})+'</div>';
  return'<div class="stat">'+th('hrb.have',{count:H.b})+' '+th('hrb.used',{count:H.used})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hrbHTML()}
