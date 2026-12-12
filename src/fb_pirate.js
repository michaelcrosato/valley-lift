// ---------------------------------------------------------------- piracy: hover in a lone truck's path, make it stop, land and take the load
const pirGuarded=e=>G.ents.some(x=>x.k==='tech'&&x.hp>0&&x.grp===e.grp&&Math.hypot(x.x-e.x,x.z-e.z)<300);
const pirOK=e=>e.k==='truck'&&e.hp>0&&e.path&&!e.arrived&&!e.esc&&!e.mt&&e.fac&&e.fac!=='you'&&!e.looted;
function updPirate(dt){const h=HL;if(!h||!h.alive||!CAR)return;
  for(const e of G.ents){if(e.k!=='truck'||e.hp<=0)continue;
    if(e.held){const d=Math.hypot(e.x-h.x,e.z-h.z);if(e.looted){e.heldT=(e.heldT||0)+dt;if(e.heldT>6)pirRelease(e)}else if(d>320){pirRelease(e);radio('fac:'+e.fac,'fac.pir_gone')}continue}
    if(!pirOK(e)||h.kind!=='heli')continue;const d=Math.hypot(e.x-h.x,e.z-h.z);if(d>70||h.agl>45||pirGuarded(e))continue;
    e.held=1;e.spd0=e.spd;e.spd=0;e.vx=e.vz=0;CAR.st.stops=(CAR.st.stops||0)+1;radio('fac:'+e.fac,'fac.pir_stop');G.prompt={k:'ui.pir.stopped',age:0}}}
function pirRelease(e){e.held=0;e.spd=e.spd0||8;e.heldT=0}
function pirNear(h){return G.ents.find(e=>e.k==='truck'&&e.held&&!e.looted&&e.hp>0&&Math.hypot(e.x-h.x,e.z-h.z)<45)}
function pirAction(h){if(!landedOK(h))return null;const e=pirNear(h);if(!e)return null;return{k:'act.pir_take',v:{fac:facName(e.fac)},fn:()=>pirTake(e)}}
function pirTake(e){const h=HL,room=Math.max(0,holdCap(h)-holdN());e.looted=1;e.heldT=0;CAR.st.robbed=(CAR.st.robbed||0)+1;
  const goods=Object.keys(GOODS),g=pick(goods),n=Math.min(room,Math.round((4+(Math.random()*7|0))*callK('pirate')));
  if(n>0){addHold(g,n);logE('log.pir_goods',{count:n,good:goodName(g),fac:facName(e.fac)})}else{const cr=Math.round(rnd(250,700)/10)*10;money(cr);logE('log.pir_cash',{cr:nf(cr),fac:facName(e.fac)})}
  addRep(e.fac,-6);deed('greed',1);deed('ruth',1);moodAll(CAR.nm&&CAR.nm.mercy>CAR.nm.ruth?-2:1);
  radio('fac:'+e.fac,'fac.pir_robbed');if(Math.random()<.25&&typeof spawnHunters==='function'&&CAR.bty&&CAR.bty[e.fac])spawnHunters(e.fac);saveCareer()}
