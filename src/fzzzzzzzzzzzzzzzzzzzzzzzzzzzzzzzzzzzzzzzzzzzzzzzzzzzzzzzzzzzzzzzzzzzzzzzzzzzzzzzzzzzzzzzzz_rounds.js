// ---------------------------------------------------------------- rounds: a team on the ground carries only what it can hump. Every volley comes out of the pouches; when they run dry they can only keep their heads down.
// A gunner's belts go fastest, a marksman's few rounds go far, and a quartermaster along means everyone carries half again as much. Land or hover close, and arms from the store top them back up
const AM_CAP={gunner:14,marksman:20},AM_BASE=30,AM_QM=1.5,AM_LOW=.25,AM_PER=2;
function amCap(e,out){const q=(out||fdOut()).some(o=>o!==e&&o.m&&o.m.role==='qm'&&!o.down)||e.m.role==='qm';return Math.round((AM_CAP[e.m.role]||AM_BASE)*(q?AM_QM:1))}
function amInit(e){if(e.am===undefined){e.amC=amCap(e);e.am=e.amC}return e.am}
function amSpend(e){amInit(e);if(e.am<=0)return 0;e.am--;const k=e.am/e.amC;
  if(e.am===0){CAR.amOut=(CAR.amOut||0)+1;radio('m:'+mercName(e.m),'crew.am_out')}else if(k<=AM_LOW&&!e.amL){e.amL=1;radio('m:'+mercName(e.m),'crew.am_low')}return e.am}
{const um=updMerc;updMerc=function(e,dt){if(!e||!e.m||e.down||e.st==='board')return um(e,dt);amInit(e);if(e.am<=0&&e.m.role!=='medic')e.cd=Math.max(e.cd||0,.5);
  const n0=G.fshots.length;const r=um(e,dt);if(G.fshots.length>n0)amSpend(e);return r}}
function amRefill(out){if(!CAR||!out.length)return 0;const S=CAR.store=CAR.store||{};const low=out.filter(e=>amInit(e)<e.amC);if(!low.length)return 0;
  const need=Math.ceil(low.length/AM_PER),got=Math.min(S.arms||0,need);if(!got){radio('ops','ops.am_none');return 0}S.arms-=got;
  const n=Math.min(low.length,got*AM_PER);for(const e of low.slice(0,n)){e.am=e.amC=amCap(e,out);e.amL=0}CAR.amR=(CAR.amR||0)+n;radio('m:'+mercName(low[0].m),'crew.am_full');return n}
{const fr=fdResupply;fdResupply=function(h,out){const r=fr(h,out);amRefill(out);return r}}
{const hf=hudFo;hudFo=function(){const r=hf();if(!G)return r;const out=fdOut();if(!out.some(e=>e.am!==undefined&&e.amC&&e.am/e.amC<=AM_LOW))return r;const d=t(out.some(e=>e.am===0)?'hud.am_out':'hud.am_low');return r?r+' · '+d:d}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play')return;const h=HL;if(!h||!h.alive||!h.onGround){G.amLand=0;return}if(G.amLand||!landedOK(h))return;
  const near=fdOut().filter(e=>Math.hypot(e.x-h.x,e.z-h.z)<FD_R&&e.am!==undefined&&e.am<e.amC);if(!near.length)return;G.amLand=1;amRefill(near)}}
// a dry soldier scrounges: going through a body turns up a few loose magazines, and someone with an empty rifle will crawl to a body close by even with the shooting still going on
const AM_SCAV=8,AM_SCR=15;
{const tk=ptTake;ptTake=function(e,b){const was=b&&!b.ptk;const r=tk(e,b);if(was&&b.ptk&&e&&e.am!==undefined&&e.amC&&e.am<e.amC){e.am=Math.min(e.amC,e.am+AM_SCAV);if(e.am/e.amC>AM_LOW)e.amL=0;CAR.amScav=(CAR.amScav||0)+1;radio('m:'+mercName(e.m),'crew.am_scav')}return r}}
{const pq=ptQuiet;ptQuiet=function(p){if(p&&p.k==='merc'&&p.am===0){const b=ptBody(p);if(b&&Math.hypot(b.x-p.x,b.z-p.z)<AM_SCR)return true}return pq(p)}}
