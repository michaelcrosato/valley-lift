// ---------------------------------------------------------------- nerve: time spent pinned down and lived through builds it. After enough of it a crew member is steady under fire for good, and incoming rounds pin them less
const NV_T=90,NV_K=.7;
function nvStep(e,dt){if(!e||e.k!=='merc'||!e.m||e.down||!(e.hp>0)||(e.sup||0)<SUP_PIN)return false;const m=e.m;m.pinT=(m.pinT||0)+dt;
  if(!m.steady&&m.pinT>=NV_T){m.steady=1;m.hist.push({d:CAR.day,k:'hist.steady'});logE('log.steady',{name:mercName(m)});radio('m:'+mercName(m),'crew.steady');return true}return false}
{const uk=supUsK;supUsK=function(m){return uk(m)*(m&&m.steady?NV_K:1)}}
{const us=updSuppress;updSuppress=function(dt){us(dt);if(!G||state!=='play')return;for(const e of G.ents)if(e.k==='merc')nvStep(e,dt)}}
function nvHTML(){if(!CAR||!CAR.crew.length)return'';const ms=CAR.crew.filter(m=>m.st!=='dead');const n=ms.filter(m=>m.steady).length;
  return`<h3>${th('nv.title')}</h3><div class="item"><p class="small dim">${th('nv.note',{s:NV_T,n:Math.round((1-NV_K)*100)})}</p>${chip(th('nv.on',{n,of:ms.length}),'#b9c7a0')}</div>`}
{const cr=TAB.crew;TAB.crew=()=>cr()+nvHTML()}
// shaken: going down twice inside a week rattles anyone who isn't steady yet. For a few days after, incoming fire pins them harder. A better infirmary at base gets them right sooner
const SH_WIN=7,SH_DAYS=3,SH_K=1.4;
const shOn=m=>!!(m&&CAR&&m.shaken>CAR.day);
function shDown(m){if(!m||!CAR)return false;m.downs=(m.downs||[]).filter(d=>CAR.day-d<SH_WIN);m.downs.push(CAR.day);if(m.steady||m.downs.length<2||shOn(m))return false;
  m.shaken=CAR.day+Math.max(1,SH_DAYS-bldLv('med'));m.hist.push({d:CAR.day,k:'hist.shaken'});logE('log.shaken',{name:mercName(m)});return true}
{const mh=mercHit;mercHit=function(e,n){const was=!!(e&&e.down);const r=mh(e,n);if(e&&e.m&&!was&&e.down)shDown(e.m);return r}}
{const uk=supUsK;supUsK=function(m){return uk(m)*(shOn(m)?SH_K:1)}}
{const nh=nvHTML;nvHTML=function(){const h=nh();if(!h||!CAR)return h;const sh=CAR.crew.filter(shOn);if(!sh.length)return h;
  return h.replace(/<\/div>$/,`<p class="small">${th('sh.list',{names:sh.map(mercName).join(', ')})}</p></div>`)}}
