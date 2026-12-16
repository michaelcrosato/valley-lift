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
