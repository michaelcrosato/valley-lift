// ---------------------------------------------------------------- field time: people left on the ground run through their water and rations. After a long stretch out they get hungry, sour and less steady. Land beside them to resupply; food from your stores turns it into a proper meal. A cook among them stretches what they carry
const FD_T=480,FD_COOK=1.5,FD_R=30,FD_TICK=60,FD_ACC=.9;
function fdOut(){return G?G.ents.filter(e=>e.k==='merc'&&!e.gone&&e.hp>0&&e.m):[]}
function fdLimit(out){return FD_T*(out.some(e=>e.m.quirk==='cook'&&!e.down)?FD_COOK:1)}
function fdResupply(h,out){if(!CAR||!out.length)return 0;const S=CAR.store=CAR.store||{};const need=Math.ceil(out.length/4),food=Math.min(S.food||0,need);if(food)S.food-=food;
  let n=0;for(const e of out){if((e.fdT||0)<60&&!e.m.fdH)continue;e.fdT=0;e.fdK=0;if(e.m.fdH){e.m.fdH=0;n++}if(food)e.m.mood=clamp(e.m.mood+3,0,100)}
  if(n||food)radio('ops',food?'ops.fd_meal':'ops.fd_water');return n}
function updField(dt){if(!G||!CAR||state!=='play')return;if(HL&&HL.mercs)for(const m of HL.mercs)if(m.fdH)m.fdH=0;const out=fdOut();if(!out.length)return;const lim=fdLimit(out);let hungry=0;
  for(const e of out){e.fdT=(e.fdT||0)+dt;if(e.fdT<lim)continue;if(!e.m.fdH){e.m.fdH=1;hungry++}if((e.fdK=(e.fdK||0)+dt)>=FD_TICK){e.fdK=0;e.m.mood=clamp(e.m.mood-1,0,100)}}
  if(hungry&&CAR.fdD!==G.t){CAR.fdD=G.t;const w=out.find(e=>e.m.fdH);if(w&&!G.fdSaid){G.fdSaid=1;radio('m:'+mercName(w.m),'crew.fd_hungry')}}
  const h=HL;if(h&&h.alive&&h.onGround){const near=out.filter(e=>Math.hypot(e.x-h.x,e.z-h.z)<FD_R);if(near.length&&near.some(e=>(e.fdT||0)>=60||e.m.fdH)){fdResupply(h,near);G.fdSaid=0}}}
{const ur=updRout;updRout=function(dt){ur(dt);updField(dt)}}
{const la=lifeAcc;lifeAcc=function(m){return la(m)*(m&&m.fdH?FD_ACC:1)}}
// you can see it from the cockpit: while anyone on the ground has run dry, the cabin panel says so
{const hf=hudFo;hudFo=function(){const r=hf();if(!G||!fdOut().some(e=>e.m.fdH))return r;const d=t('hud.fd_dry');return r?r+' · '+d:d}}
// put them down by the river and they can fill their bottles: field time runs at a third of the pace while they're on the bank. It won't feed them, so hunger still comes, only later
const FD_RIV=40,FD_RIVK=.67;
function fdRiver(e){if(typeof riverX!=='function')return false;return Math.abs(e.x-riverX(e.z))<FD_RIV}
{const uf=updField;updField=function(dt){uf(dt);if(!G||!CAR||state!=='play')return;let said=0;for(const e of fdOut())if(fdRiver(e)&&(e.fdT||0)>0){e.fdT=Math.max(0,e.fdT-dt*FD_RIVK);
  if(!said&&!G.fdRiv&&e.fdT>60){said=1;G.fdRiv=1;radio('m:'+mercName(e.m),'crew.fd_river')}}}}
// no need to set down in a hot spot: hold a low, steady hover over them for a couple of seconds and the cabin crew kicks a bag of water and rations out of the door
const FD_KAGL=6,FD_KSP=3,FD_KT=2;
function fdKick(h,dt){if(!G||!h||!h.alive||h.onGround||h.kind!=='heli'){if(G)G.fdK=0;return 0}const ok=(h.agl||99)<FD_KAGL&&Math.hypot(h.vx||0,h.vz||0)<FD_KSP;
  const near=ok?fdOut().filter(e=>Math.hypot(e.x-h.x,e.z-h.z)<FD_R&&((e.fdT||0)>=60||e.m.fdH)):[];if(!near.length){G.fdK=0;return 0}
  G.fdK=(G.fdK||0)+dt;if(G.fdK<FD_KT)return 0;G.fdK=0;G.fdSaid=0;fdResupply(h,near);return near.length}
{const uf=updField;updField=function(dt){uf(dt);if(G&&CAR&&state==='play')fdKick(HL,dt)}}
// stay out long enough near people you're at war with and they come looking: a patrol from the nearest hostile camp walks in on your ground team. Pick them up in time, or be ready
const FDP_T=300,FDP_R=2000,FDP_P=.25,FDP_EVERY=20,FDP_NEAR=80,FDP_SP=2.4;
function fdpFrom(cx,cz){let b=null,bd=FDP_R;for(const s of SITES){if(s.type!=='camp'||!s.own||s.own==='you'||s.own==='relief')continue;if(!(hostileTo(s.own)||(G.prov[s.id]||0)>0))continue;
  const d=Math.hypot(s.x-cx,s.z-cz);if(d<bd){bd=d;b=s}}return b}
function fdpSpawn(out){if(!G||!out.length)return 0;const cx=out.reduce((a,e)=>a+e.x,0)/out.length,cz=out.reduce((a,e)=>a+e.z,0)/out.length;const s=fdpFrom(cx,cz);if(!s)return 0;
  const n=3+(CAR?Math.min(3,Math.floor(CAR.pilot.lvl/4)):0);let k=0;const a0=Math.atan2(s.x-cx,s.z-cz);
  for(let i=0;i<n;i++){const a=a0+rnd(-.4,.4),d=rnd(200,260);let x=cx+Math.sin(a)*d,z=cz+Math.cos(a)*d;if(terrH(x,z)<WATER+1){const p=landSpot(cx,cz,d);if(!p)continue;x=p.x;z=p.z}
    const e=infantry(x,z,'e',null);e.fac=s.own;e.grp='fdp';G.ents.push(e);k++}
  if(k){G.prov.fdp=900;const w=out[0];radio('m:'+mercName(w.m),'crew.fdp_seen',{place:siteName(s.id)})}return k}
function fdpMove(e,dt,out){if(e.hp<=0||e.surr||e.rout||(e.sup||0)>=SUP_PIN)return;let t=null,bd=1e9;for(const m of out){const d=Math.hypot(m.x-e.x,m.z-e.z);if(d<bd){bd=d;t=m}}
  if(!t||bd<FDP_NEAR)return;const dx=t.x-e.x,dz=t.z-e.z,s=FDP_SP*dt;e.x+=dx/bd*s;e.z+=dz/bd*s;e.y=terrH(e.x,e.z);e.ry=Math.atan2(-dx,-dz);e.run=true;e.ph=(e.ph||0)+dt*8}
{const uf=updField;updField=function(dt){uf(dt);if(!G||!CAR||state!=='play')return;const out=fdOut();if(!out.length){G.fdPat=0;return}
  for(const e of G.ents)if(e.grp==='fdp'&&e.k==='inf')fdpMove(e,dt,out);if(G.fdPat)return;if(!out.some(e=>(e.fdT||0)>=FDP_T))return;
  if((G.fdpC=(G.fdpC||0)-dt)>0)return;G.fdpC=FDP_EVERY;if(Math.random()<FDP_P&&fdpSpawn(out))G.fdPat=1}}
// a quiet team is harder to find: under hold-fire orders the chance of a patrol is halved. And a team that beats the patrol off is proud of it
const FDP_QK=.5;
{const fs=fdpSpawn;fdpSpawn=function(out){if(typeof foMode==='function'&&foMode()==='hold'&&Math.random()<FDP_QK)return 0;return fs(out)}}
function fdpHeld(){if(!G||!G.fdPat||G.fdPat===2)return 0;const ps=G.ents.filter(e=>e.grp==='fdp'&&e.k==='inf');if(ps.some(e=>e.hp>0&&!e.surr))return 0;const out=fdOut();if(!out.length)return 0;
  G.fdPat=2;for(const e of out){e.m.mood=clamp(e.m.mood+2,0,100);mercXP(e.m,10)}addXP(40);radio('m:'+mercName(out[0].m),'crew.fdp_held');return out.length}
{const uf=updField;updField=function(dt){uf(dt);if(G&&CAR&&state==='play'&&G.fdPat===1&&(G.fdpH=(G.fdpH||0)-dt)<=0){G.fdpH=1;fdpHeld()}}}
// once a patrol is on its way, the map shows roughly where it is, and the team calls out when it's close
const FDP_CLOSE=150;
function fdpMark(){if(!G)return 0;G.marks=(G.marks||[]).filter(m=>!m.fdp);const ps=G.ents.filter(e=>e.grp==='fdp'&&e.k==='inf'&&e.hp>0&&!e.surr);if(!ps.length)return 0;
  const x=ps.reduce((a,e)=>a+e.x,0)/ps.length,z=ps.reduce((a,e)=>a+e.z,0)/ps.length;G.marks.push({x,z,k:'mark.patrol',fdp:1});
  if(G.fdPat===1&&!G.fdpCl){const out=fdOut();const c=out.find(m=>ps.some(e=>Math.hypot(e.x-m.x,e.z-m.z)<FDP_CLOSE));if(c){G.fdpCl=1;radio('m:'+mercName(c.m),'crew.fdp_close')}}return ps.length}
{const uf=updField;updField=function(dt){uf(dt);if(!G||!CAR||state!=='play')return;if((G.fdpM=(G.fdpM||0)-dt)>0)return;G.fdpM=2;if(!G.fdPat){G.fdpCl=0;if((G.marks||[]).some(m=>m.fdp))G.marks=G.marks.filter(m=>!m.fdp);return}fdpMark()}}
