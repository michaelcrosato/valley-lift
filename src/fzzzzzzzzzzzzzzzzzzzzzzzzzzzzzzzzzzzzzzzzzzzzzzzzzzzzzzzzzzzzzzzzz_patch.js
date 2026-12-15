// ---------------------------------------------------------------- field patch: a mechanic riding along can patch the hull once you set down away from base. Each mechanic carries a kit worth FP_KIT hull points, and the kits refill at base
const FP_KIT=30,FP_RATE=3,FP_CAP=.6;
function fpMechs(h){return h&&h.mercs?h.mercs.filter(m=>m&&m.role==='mechanic'&&m.st==='ok').length:0}
function fpKit(h){const n=fpMechs(h);if(h.fpN!==n){h.fpLeft=Math.min(h.fpLeft==null?FP_KIT*n:h.fpLeft,FP_KIT*n);h.fpN=n}return h.fpLeft||0}
function fpStep(h,dt,landed,atBase){if(!h||!h.alive||!h.S)return 0;const n=fpMechs(h);if(!n){h.fpN=0;h.fpLeft=0;return 0}
  if(atBase){h.fpN=n;h.fpLeft=FP_KIT*n;return 0}fpKit(h);if(!landed||h.fpLeft<=0)return 0;
  const cap=h.S.hull*FP_CAP;if(h.hull>=cap)return 0;const a=Math.min(dt*FP_RATE*(1+pstat('hands')),h.fpLeft,cap-h.hull);h.hull+=a;h.fpLeft-=a;CAR&&(CAR.fpT=(CAR.fpT||0)+a);return a}
function updPatch(dt){const h=HL;if(!G||state!=='play'||!h)return;const landed=landedOK(h),atBase=landed&&dist2(SITE.base,h)<(h.kind==='plane'?340:200);
  if(fpStep(h,dt,landed,atBase)>0&&G.fpSaid!==h){G.fpSaid=h;G.prompt={k:'ui.fp_work',age:0}}}
function fpHTML(){const h=HL;if(!h||!fpMechs(h))return'';return `<div class="item"><b>${th('fp.title')}</b> ${chip(th('fp.left',{n:Math.round(fpKit(h))}),'#ffd27f')}<p class="small">${th('fp.how',{n:Math.round(FP_CAP*100)})}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+fpHTML()}
