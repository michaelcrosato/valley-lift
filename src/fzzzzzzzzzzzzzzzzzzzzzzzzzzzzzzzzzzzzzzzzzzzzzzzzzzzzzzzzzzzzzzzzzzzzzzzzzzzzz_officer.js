// ---------------------------------------------------------------- officers: the strongest outposts have someone in charge. While they're up, riflemen near them shake off being pinned twice as fast. Drop the officer and the rest lose heart: they give up more easily for the rest of the fight
const OF_STR=65,OF_LV=6,OF_HP=14,OF_R=40,OF_XP=20;
function ofPost(s){if(!G||!CAR||!s||s.own==='you'||s.own==='relief')return 0;const str=(CAR.fac[s.own]||{}).str||50;if(!(str>OF_STR||CAR.pilot.lvl>=OF_LV))return 0;
  const e=G.ents.find(e=>e.k==='inf'&&e.site===s.id&&!e.sn&&!e.off&&e.fac===s.own);if(!e)return 0;e.off=1;e.hp=OF_HP;return 1}
{const sc=spawnCampDefences;spawnCampDefences=function(s){const r=sc(s);if(G)ofPost(s);return r}}
function ofStep(o,dt){if(!G||!o||!o.off)return 0;if(o.hp<=0){if(!o.ofDead){o.ofDead=1;G.ofDown=G.ofDown||{};if(o.site)G.ofDown[o.site]=1;if(CAR){CAR.ofK=(CAR.ofK||0)+1;addXP(OF_XP)}radio('pilot','pilot.officer_down')}return 0}
  let n=0;for(const e of G.ents)if(e!==o&&e.k==='inf'&&e.hp>0&&e.sup>0&&e.site===o.site&&Math.hypot(e.x-o.x,e.z-o.z)<OF_R){e.sup=Math.max(0,e.sup-dt*SUP_FADE);n++}
  if(o.seen&&!o.ofSaid){o.ofSaid=1;if(CAR&&CAR.ofD!==CAR.day){CAR.ofD=CAR.day;radio('pilot','pilot.officer')}}return n}
function updOfficer(dt){if(!G||state!=='play')return;for(const e of G.ents)if(e.off)ofStep(e,dt)}
{const ms=maybeSurrender;maybeSurrender=function(e){ms(e);if(e&&!e.surr&&e.site&&G&&G.ofDown&&G.ofDown[e.site])ms(e)}}
