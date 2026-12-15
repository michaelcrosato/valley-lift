// ---------------------------------------------------------------- field patch: a mechanic riding along can patch the hull once you set down away from base. Each mechanic carries a kit worth FP_KIT hull points, and the kits refill at base
const FP_KIT=30,FP_RATE=3,FP_CAP=.6;
function fpMechs(h){return h&&h.mercs?h.mercs.filter(m=>m&&m.role==='mechanic'&&m.st==='ok').length:0}
// a seasoned mechanic packs a bigger kit: FP_LVL more hull per level past the first
const FP_LVL=5;
function fpMax(h){let n=0;if(h&&h.mercs)for(const m of h.mercs)if(m&&m.role==='mechanic'&&m.st==='ok')n+=FP_KIT+FP_LVL*Math.max(0,(m.lvl||1)-1);return n}
// forward points keep spare panels in the tent, so landing at one refills the kits too
function fpFarp(h){return !!(CAR&&typeof farps==='function'&&farps().some(f=>Math.hypot(f.x-h.x,f.z-h.z)<60))}
function fpKit(h){const n=fpMechs(h),mx=fpMax(h);if(h.fpN!==n){h.fpLeft=Math.min(h.fpLeft==null?mx:h.fpLeft,mx);h.fpN=n}return h.fpLeft||0}
function fpStep(h,dt,landed,atBase){if(!h||!h.alive||!h.S)return 0;const n=fpMechs(h);if(!n){h.fpN=0;h.fpLeft=0;return 0}
  if(atBase){h.fpN=n;h.fpLeft=fpMax(h);return 0}fpKit(h);if(!landed||h.fpLeft<=0)return 0;
  const pw=!!(h.S.fx&&h.S.fx.patch),cap=h.S.hull*(pw?1:FP_CAP);if(h.hull>=cap)return 0;const a=Math.min(dt*FP_RATE*(pw?2:1)*(1+pstat('hands')),h.fpLeft,cap-h.hull);h.hull+=a;h.fpLeft-=a;CAR&&(CAR.fpT=(CAR.fpT||0)+a);return a}
function updPatch(dt){const h=HL;if(!G||state!=='play'||!h)return;const landed=landedOK(h),atBase=landed&&(dist2(SITE.base,h)<(h.kind==='plane'?340:200)||fpFarp(h));
  if(fpStep(h,dt,landed,atBase)>0&&G.fpSaid!==h){G.fpSaid=h;G.prompt={k:'ui.fp_work',age:0}}}
function fpHTML(){const h=HL;if(!h||!fpMechs(h))return'';return `<div class="item"><b>${th('fp.title')}</b> ${chip(th('fp.left',{n:Math.round(fpKit(h))}),'#ffd27f')}<p class="small">${th('fp.how',{n:Math.round(FP_CAP*100)})}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+fpHTML()}
// Patchwork, a legendary ceramic plate built to take field repairs: kits patch twice as fast and right up to full hull
LEG.quilt={b:'cer',fx:'patch'};
