// ---------------------------------------------------------------- the radioman: bigger outposts keep someone on the set. Once the shooting starts they call for help, and if they're left talking long enough an armed column comes down the road from their nearest post. Pinning them stops the call; killing them ends it
const RO_STR=55,RO_LV=4,RO_T=45;
function roPost(s){if(!G||!CAR||!s||s.own==='you'||s.own==='relief')return 0;const str=(CAR.fac[s.own]||{}).str||50;if(!(str>RO_STR||CAR.pilot.lvl>=RO_LV))return 0;
  const e=G.ents.find(e=>e.k==='inf'&&e.site===s.id&&!e.sn&&!e.off&&!e.rad&&e.fac===s.own);if(!e)return 0;e.rad=1;e.roT=0;return 1}
{const sc=spawnCampDefences;spawnCampDefences=function(s){const r=sc(s);if(G)roPost(s);return r}}
const roAlert=e=>!!(G&&G.ents.some(o=>o!==e&&o.site===e.site&&(o.k==='inf'||o.k==='aa')&&(o.hp<=0||(o.sup||0)>=SUP_PIN)));
function roFrom(e){const S=SITE[e.site];const own=ownSites(e.fac).filter(s=>s.id!==e.site).sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z));if(own[0])return{x:own[0].x,z:own[0].z};
  for(let i=0;i<12;i++){const a=rnd(0,TAU),x=S.x+Math.cos(a)*1500,z=S.z+Math.sin(a)*1500;if(terrH(x,z)>WATER+2)return{x,z}}return null}
function roQrf(e){const S=SITE[e.site],f=roFrom(e);if(!S||!f)return null;const n=2+(CAR&&CAR.pilot.lvl>=8?1:0);
  const c=spawnConvoy(e.fac,[f,{x:(f.x+S.x)/2+rnd(-150,150),z:(f.z+S.z)/2+rnd(-150,150)},{x:S.x+rnd(-30,30),z:S.z+rnd(-30,30)}],{n,armed:n,spd:11,flags:{qrf:1}});
  CAR&&(CAR.roQ=(CAR.roQ||0)+1);radio('ops','ops.ro_qrf',{place:siteName(e.site)});return c}
function roStep(e,dt){if(!G||!e||!e.rad||e.roDone)return 0;if(!(e.hp>0)){e.roDone=1;if(e.roT>0)radio('pilot','pilot.ro_dead');return 0}if(!roAlert(e))return 0;
  if(!e.roSaid){e.roSaid=1;radio('pilot','pilot.ro_call')}if((e.sup||0)>=SUP_PIN)return 0;e.roT+=dt;if(e.roT>=RO_T){e.roDone=1;roQrf(e);return 2}return 1}
function updRadioOp(dt){if(!G||state!=='play')return;for(const e of G.ents)if(e.rad)roStep(e,dt)}
// the radio jammer: fit one and, while you're within range of a radioman, their call takes twice as long to get through
const JM_R=1200,JM_K=.5;
function jmFit(g){if(!g||!g.eq||!CAR)return false;for(const k in g.eq){const it=CAR.items[g.eq[k]];if(it&&IB[it.b]&&IB[it.b].jam)return true}return false}
{const vs=vstats;vstats=function(g){const S=vs(g);if(jmFit(g))S.jam=1;return S}}
function jmOn(e){const h=HL;return !!(h&&h.alive&&h.S&&h.S.jam&&e&&Math.hypot(h.x-e.x,h.z-e.z)<JM_R)}
{const rs=roStep;roStep=function(e,dt){const j=jmOn(e);if(j&&e&&e.rad&&!e.jmSaid&&e.roSaid){e.jmSaid=1;radio('pilot','pilot.jam')}return rs(e,j?dt*JM_K:dt)}}
// the column dismounts: when a called-in vehicle reaches the outpost, the riflemen riding in it jump down and join the fight
const QR_N=3;
function qrUnload(v,site){if(!G||!v||!v.qrf||v.unloaded||!(v.hp>0)||!v.arrived)return 0;v.unloaded=1;let n=0;
  for(let i=0;i<QR_N;i++){const a=rnd(0,TAU),x=v.x+Math.cos(a)*4,z=v.z+Math.sin(a)*4;const e=infantry(x,z,'e',site||v.qsite);e.fac=v.fac;e.qrf=1;G.ents.push(e);n++}
  if(n&&!G.qrSaid){G.qrSaid=1;radio('pilot','pilot.qrf_out')}return n}
{const rq=roQrf;roQrf=function(e){const c=rq(e);if(c)for(const v of c)v.qsite=e.site;return c}}
function updQrf(){if(!G||state!=='play')return;for(const v of G.ents)if(v.qrf&&v.arrived&&!v.unloaded&&(v.k==='tech'||v.k==='truck'))qrUnload(v)}
{const ur=updRadioOp;updRadioOp=function(dt){ur(dt);updQrf()}}
