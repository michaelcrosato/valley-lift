// ---------------------------------------------------------------- low passes: roaring in low and fast over riflemen makes them hug the dirt. A Howler siren on the avionics rack turns a pass into a real scare
const HW_AGL=30,HW_SPD=30,HW_R=40,HW_BASE=.5,HW_SIREN=1.5;
function hwFit(g){if(!g||!g.eq||!CAR)return false;for(const k in g.eq){const it=CAR.items[g.eq[k]];if(it&&IB[it.b]&&IB[it.b].howl)return true}return false}
{const vs=vstats;vstats=function(g){const S=vs(g);if(hwFit(g))S.howl=1;return S}}
function hwRate(h){if(!h||!h.alive||h.onGround||h.kind!=='heli')return 0;if(h.y-groundAt(h.x,h.z)>HW_AGL||Math.hypot(h.vx,h.vz)<HW_SPD)return 0;return (h.S&&h.S.howl?HW_SIREN:HW_BASE)*(1+pstat('pin'))}
function hwStep(h,dt){const r=hwRate(h);if(!r)return 0;let n=0;
  for(const e of G.ents){if(e.k!=='inf'||e.hp<=0||!entHostile(e)||Math.hypot(e.x-h.x,e.z-h.z)>HW_R)continue;const was=(e.sup||0)>=SUP_PIN;e.sup=Math.min(SUP_MAX,(e.sup||0)+r*dt);n++;
    if(!was&&e.sup>=SUP_PIN&&CAR)CAR.supN=(CAR.supN||0)+1}
  if(n&&h.S&&h.S.howl&&SFX.horn&&!(G.hwT>0)){G.hwT=4;SFX.horn()}return n}
function updHowl(dt){if(!G||state!=='play')return;if(G.hwT>0)G.hwT-=dt;hwStep(HL,dt)}
