// Round 577: lost and found. Every few days someone at camp loses a small thing: a compass, a lighter, a photo from home. Crewmates may find it. An honest finder hands it back and both feel good about it, a joker hides it for a day first, and a greedy finder may keep it. A lost-and-found box by the door helps things turn up, and anything still missing after ten days is gone for good.
function lafLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
const LAF_ITEMS=['compass','lighter','photo','sock','knife','watch'];
function lafBuy(){if(!CAR||CAR.lafBox)return false;if(!canPay(1)){toast(t('laf.broke'),'bad');return false}CAR.cr-=1;CAR.lafBox=true;return true}
function lafLose(roll){if(!CAR||CAR.lafLost||lafLive().length<2)return null;if(CAR.lafLast!==undefined&&(CAR.day||0)-CAR.lafLast<5)return null;CAR.lafLast=CAR.day||0;
  const r=roll==null?Math.random():roll;const L=lafLive();const o=L[Math.floor(r*L.length)%L.length];const it=LAF_ITEMS[Math.floor(r*97)%LAF_ITEMS.length];
  CAR.lafLost={id:o.id,it,d:CAR.day||0};return o}
function lafFind(roll,keep){const lo=CAR&&CAR.lafLost;if(!lo)return'none';const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const L=lafLive();const o=L.find(m=>m.id===lo.id);
  if(!o){CAR.lafLost=null;return'none'}const big=lo.it==='photo'?1:0;
  if(lo.hid){const j=L.find(m=>m.id===lo.hid);up(o,2+big);if(j)up(j,1);CAR.lafLost=null;CAR.lafBack=(CAR.lafBack||0)+1;return'prank_back'}
  if((CAR.day||0)-lo.d>=10){up(o,-2-big);CAR.lafLost=null;radio('m:'+mercName(o),'laf.gone_'+lo.it,{});return'gone'}
  const r=roll==null?Math.random():roll;if(r>=(CAR.lafBox?.5:.3))return'missing';
  const F=L.filter(m=>m!==o);if(!F.length)return'missing';const f=F[Math.floor(r*10)%F.length];
  if(f.quirk==='joker'){lo.hid=f.id;up(o,-1);up(f,1);return'prank'}
  if(f.trait==='greedy'&&(keep==null?Math.random():keep)<.5){CAR.lafLost=null;CAR.lafKept=(CAR.lafKept||0)+1;up(o,-1);return'kept'}
  up(o,2+big);up(f,1);CAR.lafLost=null;CAR.lafBack=(CAR.lafBack||0)+1;radio('m:'+mercName(o),'laf.back_'+lo.it,{});return'returned'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.lafD===CAR.day)return;if(CAR.lafD!==undefined){if(CAR.lafLost)lafFind();else if(Math.random()<.4)lafLose()}CAR.lafD=CAR.day}}
function lafHTML(){if(!CAR||lafLive().length<2)return'';const lo=CAR.lafLost;const o=lo&&lafLive().find(m=>m.id===lo.id);
  return'<div class="stat">'+th('laf.title')+(o?' '+th('laf.now_'+lo.it,{name:mercName(o)}):'')+(CAR.lafBack?' '+th('laf.back',{count:CAR.lafBack}):'')+(CAR.lafBox?'':' '+B(th('laf.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{lafBuy();renderUI()},{k:'lafbuy'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+lafHTML()}
