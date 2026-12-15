// ---------------------------------------------------------------- the loader: a new crew job. A fit loader riding along keeps a cabin rack of spare rockets, filled on the base pads, and feeds them into the pod in flight
ROLES.push('loader');
const LD_T=5;
const loadAboard=h=>!!(h&&h.mercs&&h.mercs.some(m=>m&&m.role==='loader'&&m.st==='ok'));
const ldCap=h=>h&&h.S&&h.S.pod?Math.ceil(h.S.pod.ammo*.5):0;
function ldStep(h,dt,atBase){if(!h||!h.alive||!h.S||!h.S.pod||!loadAboard(h))return false;const cap=ldCap(h);if(h.ldR===undefined)h.ldR=0;h.ldR=Math.min(h.ldR,cap);
  if(atBase){h.ldR=cap;h.ldT=0;return false}
  if(h.rkt<h.S.pod.ammo&&h.ldR>0){h.ldT=(h.ldT||0)+dt;const lt=LD_T/(1+pstat('rack'));if(h.ldT>=lt){h.ldT-=lt;h.ldR--;h.rkt++;return true}}else h.ldT=0;return false}
function updLoader(dt){const h=HL;if(!G||state!=='play'||!h)return;const atBase=landedOK(h)&&dist2(SITE.base,h)<(h.kind==='plane'?340:200);if(ldStep(h,dt,atBase)&&!G.ldSaid){G.ldSaid=1;G.prompt={k:'ui.ld_feed',age:0}}}
function ldHTML(){const h=HL;if(!h||!h.S||!h.S.pod||!loadAboard(h))return'';return `<div class="item"><b>${th('ld.title')}</b> ${chip(th('ld.rack',{n:h.ldR||0,max:ldCap(h)}),'#ffd27a')}<p class="small">${th('ld.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+ldHTML()}
