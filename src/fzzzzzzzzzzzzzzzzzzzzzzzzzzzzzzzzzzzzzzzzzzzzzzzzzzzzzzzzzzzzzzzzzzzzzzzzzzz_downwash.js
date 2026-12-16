// ---------------------------------------------------------------- rotor wash as a weapon: hover low and slow right over riflemen and the wind and grit flatten them. It pins them like fire does, harder on loose dry ground. It also puts you very close to their rifles
const DW_R=28,DW_AGL=14,DW_SPD=8,DW_RATE=.6;
function dwRate(h){if(!h||!h.alive||h.kind!=='heli'||h.onGround)return 0;const agl=h.y-terrH(h.x,h.z);if(agl>DW_AGL||Math.hypot(h.vx||0,h.vz||0)>DW_SPD)return 0;
  const k=typeof dustK==='function'?dustK(h.x,h.z):0;return DW_RATE*(1+k)*(1+pstat('pin'))}
function dwStep(h,dt){const r=dwRate(h);if(!r||!G)return 0;let n=0;
  for(const e of G.ents){if(e.k!=='inf'||e.hp<=0||!entHostile(e)||Math.hypot(e.x-h.x,e.z-h.z)>DW_R)continue;const was=(e.sup||0)>=SUP_PIN;e.sup=Math.min(SUP_MAX,(e.sup||0)+r*dt);n++;
    if(!was&&e.sup>=SUP_PIN&&CAR){CAR.supN=(CAR.supN||0)+1;if(CAR.dwD!==CAR.day){CAR.dwD=CAR.day;radio('pilot','pilot.downwash')}}}return n}
function updDownwash(dt){if(!G||state!=='play')return;dwStep(HL,dt)}
