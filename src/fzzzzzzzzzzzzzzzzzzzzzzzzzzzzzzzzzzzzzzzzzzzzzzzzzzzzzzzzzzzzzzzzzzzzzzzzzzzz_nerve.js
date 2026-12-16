// ---------------------------------------------------------------- nerve: time spent pinned down and lived through builds it. After enough of it a crew member is steady under fire for good, and incoming rounds pin them less
const NV_T=90,NV_K=.7;
function nvStep(e,dt){if(!e||e.k!=='merc'||!e.m||e.down||!(e.hp>0)||(e.sup||0)<SUP_PIN)return false;const m=e.m;m.pinT=(m.pinT||0)+dt;
  if(!m.steady&&m.pinT>=NV_T){m.steady=1;m.hist.push({d:CAR.day,k:'hist.steady'});logE('log.steady',{name:mercName(m)});radio('m:'+mercName(m),'crew.steady');return true}return false}
{const uk=supUsK;supUsK=function(m){return uk(m)*(m&&m.steady?NV_K:1)}}
{const us=updSuppress;updSuppress=function(dt){us(dt);if(!G||state!=='play')return;for(const e of G.ents)if(e.k==='merc')nvStep(e,dt)}}
function nvHTML(){if(!CAR||!CAR.crew.length)return'';const ms=CAR.crew.filter(m=>m.st!=='dead');const n=ms.filter(m=>m.steady).length;
  return`<h3>${th('nv.title')}</h3><div class="item"><p class="small dim">${th('nv.note',{s:NV_T,n:Math.round((1-NV_K)*100)})}</p>${chip(th('nv.on',{n,of:ms.length}),'#b9c7a0')}</div>`}
{const cr=TAB.crew;TAB.crew=()=>cr()+nvHTML()}
