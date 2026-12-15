// ---------------------------------------------------------------- your own people get pinned too: a rifleman's burst at one of your squad makes them duck and fire slower. Veterans shrug it off, and a vest helps them hold their nerve
const SUP_US=.45;
function supUsK(m){if(!m)return 1;return ((m.lvl||1)>=5?.5:1)*(m.vest>0?.8:1)*(m.trait==='tough'?.8:1)}
function supUs(e){if(!e||e.k!=='merc'||e.down||!(e.hp>0))return 0;const was=(e.sup||0)>=SUP_PIN;e.sup=Math.min(SUP_MAX,(e.sup||0)+SUP_US*supUsK(e.m));
  if(!was&&e.sup>=SUP_PIN&&!G.supUsSaid&&e.m){G.supUsSaid=1;radio('ops','ops.sup_us',{name:mercName(e.m)})}return e.sup}
// steadying your people: a pilot with the Leader skill gets the squad back on its feet faster, and hovering low over them while they're under fire steadies them more
const SUP_RALLY_R=60,SUP_RALLY_AGL=40;
function supRally(e,h){if(!e||e.k!=='merc')return 1;let k=1+2*pstat('squad');if(h&&h.alive&&!h.onGround&&h.kind==='heli'&&Math.hypot(h.x-e.x,h.z-e.z)<SUP_RALLY_R&&h.y-groundAt(h.x,h.z)<SUP_RALLY_AGL)k*=2;return k}
{const us=updSuppress;updSuppress=function(dt){us(dt);if(!G||state!=='play')return;const h=HL;for(const e of G.ents)if(e.k==='merc'&&e.sup>0){const k=supRally(e,h);if(k>1)e.sup=Math.max(0,e.sup-dt*SUP_FADE*(k-1))}}}
