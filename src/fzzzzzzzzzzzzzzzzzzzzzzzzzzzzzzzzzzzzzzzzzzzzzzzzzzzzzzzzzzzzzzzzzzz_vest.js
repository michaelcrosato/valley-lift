// ---------------------------------------------------------------- flak vests: buy a vest for a crew member. It soaks up part of every hit they take on the ground until it's shot to rags, then it needs replacing
const VS_COST=450,VS_HP=120,VS_ABS=.3,VS_MEND=20;
// a better armory knocks 10% off a vest per level, up to 30%
const vsCost=()=>Math.round(VS_COST*(1-.1*Math.min(3,bldLv('armory'))));
const vsOk=m=>!!(m&&m.st==='ok'&&!m.away);
function vsBuy(m){if(!CAR||!vsOk(m)||(m.vest||0)>=VS_HP||!canPay(vsCost()))return false;money(-vsCost());m.vest=VS_HP;CAR.vsN=(CAR.vsN||0)+1;saveCareer();return true}
function vsSoak(m,n){if(!m||!(m.vest>0)||!(n>0))return n;const a=Math.min(n*VS_ABS,m.vest);m.vest-=a;
  if(m.vest<=1e-9){m.vest=0;m.hist.push({d:CAR.day,k:'hist.vest_gone'});logE('log.vest_gone',{name:mercName(m)})}return n-a}
{const mh=mercHit;mercHit=function(e,n){if(e&&e.m&&!e.down&&e.hp>0)n=vsSoak(e.m,n);return mh(e,n)}}
function vsHTML(){if(!CAR)return'';const ms=CAR.crew.filter(vsOk);if(!ms.length)return'';const re=()=>renderUI();const on=ms.filter(m=>m.vest>0).length;
  let h=`<h3>${th('vs.title')}</h3><div class="item"><p class="small dim">${th('vs.note',{cr:nf(vsCost()),n:Math.round(VS_ABS*100)})}</p>${chip(th('vs.on',{n:on,of:ms.length}),'#b9c7a0')}`;
  for(const m of ms.filter(x=>(x.vest||0)<VS_HP).slice(0,8))h+=B(th(m.vest>0?'vs.swap':'vs.buy',{name:mercName(m),n:Math.round((m.vest||0)/VS_HP*100)}),()=>{if(!vsBuy(m))return toast(t('sky.cash'));toast(t('vs.done',{name:mercName(m)}),'good');re()},{k:'vs'+m.id,off:!canPay(vsCost())});
  return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+vsHTML()}
// a quartermaster at base stitches worn vests back together overnight: VS_MEND points per quartermaster per vest
function vsDay(){if(!CAR)return 0;const q=staffN('qm');if(!q)return 0;let n=0;for(const m of CAR.crew)if(m.vest>0&&m.vest<VS_HP){m.vest=Math.min(VS_HP,m.vest+VS_MEND*q);n++}return n}
