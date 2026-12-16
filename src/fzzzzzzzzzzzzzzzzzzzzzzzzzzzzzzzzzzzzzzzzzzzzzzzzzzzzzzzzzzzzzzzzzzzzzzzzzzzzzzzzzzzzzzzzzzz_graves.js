// ---------------------------------------------------------------- graves: a merc who dies out in the field is buried where they fell, and the grave stays on the map
// land beside it and the friends aboard pay their respects: it steadies them, once a day at each grave
const GV_R=40,GV_MOOD=3;
function gvMark(g){G.marks=G.marks||[];if(!G.marks.some(k=>k.gv===g.id))G.marks.push({x:g.x,z:g.z,k:'mark.grave',gv:g.id})}
function gvBury(m,x,z){if(!m||!CAR)return null;CAR.graves=CAR.graves||[];if(CAR.graves.some(g=>g.id===m.id))return null;
  const g={id:m.id,n:mercName(m),x,z,d:CAR.day||0};CAR.graves.push(g);if(G)gvMark(g);return g}
{const md=mercDies;mercDies=function(m,why){const e=G&&why==='hist.died_field'&&G.ents.find(o=>o.k==='merc'&&o.m===m);const r=md(m,why);if(e)gvBury(m,e.x,e.z);return r}}
function gvVisit(h){if(!h||!CAR||!CAR.graves||!landedOK(h))return 0;const g=CAR.graves.find(g=>Math.hypot(g.x-h.x,g.z-h.z)<GV_R);if(!g)return 0;
  const D=CAR.gvD=CAR.gvD||{};if(D[g.id]===CAR.day)return 0;D[g.id]=CAR.day;let n=0;
  for(const m of h.mercs||[]){if(!m||!(m.rel&&m.rel[g.id]>0))continue;m.mood=clamp((m.mood||0)+GV_MOOD,0,100);n++}
  CAR.gvV=(CAR.gvV||0)+1;radio(n&&h.mercs.find(m=>m.rel&&m.rel[g.id]>0)?'m:'+mercName(h.mercs.find(m=>m.rel&&m.rel[g.id]>0)):'pilot','crew.gv_visit',{name:g.n});return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play')return;if(CAR.graves&&!G.gvM){G.gvM=1;for(const g of CAR.graves)gvMark(g)}if(HL&&HL.onGround)gvVisit(HL)}}
function gvHTML(){const L=CAR&&CAR.graves||[];if(!L.length)return'';return'<div class="stat">'+th('gv.tab_h')+'</div>'+L.slice(-8).map(g=>'<div class="stat">'+th('gv.row',{name:g.n,day:g.d})+'</div>').join('')}
{const cr=TAB.crew;TAB.crew=()=>cr()+gvHTML()}
