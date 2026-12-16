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
// you can see them: each grave is a low mound with a wooden marker, and after a visit someone has left wildflowers on it
function gvEnts(){if(!G||!CAR)return 0;G.ents=G.ents.filter(e=>e.k!=='gvstone');let n=0;for(const g of CAR.graves||[]){G.ents.push({k:'gvstone',x:g.x,y:terrH(g.x,g.z),z:g.z,gv:g.id});n++}G.gvE=1;return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&CAR&&state==='play'&&CAR.graves&&CAR.graves.length&&(!G.gvE||G.ents.filter(e=>e.k==='gvstone').length!==CAR.graves.length))gvEnts()}}
{const gv=gvVisit;gvVisit=function(h){const n=gv(h);if(n>0){const g=CAR.graves.find(g=>Math.hypot(g.x-h.x,g.z-h.z)<GV_R);if(g)g.fl=CAR.day||0}return n}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='gvstone')return d2(e,s);const y=e.y;drawMesh(MESH.crate,model(e.x,y+.1,e.z,0,0,0,1.0,.25,2.0),[.32,.26,.2]);
  drawMesh(MESH.pole,model(e.x,y,e.z-.8,0,0,0,1.2,1.1/9,1.2),[.42,.33,.22]);drawMesh(MESH.crate,model(e.x,y+.8,e.z-.8,0,0,0,.7,.08,.08),[.42,.33,.22]);
  const g=(CAR.graves||[]).find(g=>g.id===e.gv);if(g&&g.fl!==undefined&&(CAR.day||0)-g.fl<4)for(let i=0;i<3;i++)drawMesh(MESH.ball,model(e.x+(i-1)*.25,y+.3,e.z+.3,0,0,0,.12,.12,.12),[[.9,.85,.3],[.85,.4,.6],[.95,.95,.95]][i])}}
// remembering: each week after a burial, the friends of the fallen think of them. If someone has been out to the grave lately it comforts them; if nobody has, it weighs on them
const GV_WEEK=7,GV_RECENT=3;
function gvWeek(day,crew){let n=0;for(const g of CAR.graves||[]){const age=day-g.d;if(age<=0||age%GV_WEEK)continue;const fr=(crew||[]).filter(m=>m&&m.st!=='dead'&&m.rel&&m.rel[g.id]>0);if(!fr.length)continue;
  const kept=g.fl!==undefined&&day-g.fl<=GV_RECENT;for(const m of fr)m.mood=clamp((m.mood||0)+(kept?2:-1),0,100);n++;
  const best=fr.reduce((b,m)=>!b||m.rel[g.id]>b.rel[g.id]?m:b,null);radio('m:'+mercName(best),kept?'crew.gv_week_kept':'crew.gv_week',{name:g.n,count:age/GV_WEEK})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play'||!CAR.graves||!CAR.graves.length)return;if(CAR.gvWD===CAR.day)return;const first=CAR.gvWD===undefined;CAR.gvWD=CAR.day;if(!first)gvWeek(CAR.day||0,CAR.crew)}}
// left on the grave: if nobody was there to take what the fallen carried, it is buried with them on top of the mound, and the first friend to visit takes it home
{const gb=gvBury;gvBury=function(m,x,z){const g=gb(m,x,z);if(g&&m.ks){g.ks=m.ks;m.ks=null}return g}}
function gvTake(g,mercs){if(!g||!g.ks)return null;const f=(mercs||[]).filter(m=>m&&!m.ks&&m.rel&&m.rel[g.id]>0).sort((a,b)=>b.rel[g.id]-a.rel[g.id])[0];if(!f)return null;
  f.ks=g.ks;f.ksFrom=g.n;g.ks=null;CAR.gvT=(CAR.gvT||0)+1;radio('m:'+mercName(f),'crew.gv_take',{name:g.n,item:t('ks.'+f.ks)});return f}
{const gv=gvVisit;gvVisit=function(h){const n=gv(h);if(n>0){const g=CAR.graves.find(g=>Math.hypot(g.x-h.x,g.z-h.z)<GV_R);gvTake(g,h.mercs)}return n}}
// a few words: when someone pious is in the field at a burial, they say something over the grave, and the rest of the team takes some comfort from it
const GV_RITE=2;
function gvRite(g,out){if(!g||g.rite)return null;const p=(out||[]).find(e=>e.m&&!e.down&&e.m.quirk==='pious');if(!p)return null;g.rite=1;
  for(const e of out)if(e.m&&!e.down)e.m.mood=clamp((e.m.mood||0)+GV_RITE,0,100);CAR.gvR=(CAR.gvR||0)+1;radio('m:'+mercName(p.m),'crew.gv_rite',{name:g.n});return p}
{const gb=gvBury;gvBury=function(m,x,z){const g=gb(m,x,z);if(g&&G)gvRite(g,fdOut().filter(e=>e.m!==m));return g}}
// a vigil: a team that makes camp near a grave spends the evening telling stories about whoever lies there; the ones who knew them come away steadier
const GV_VIGIL_R=60,GV_VIGIL=2;
function gvVigil(f,out){if(!f||f.gvV||!CAR.graves)return 0;const g=CAR.graves.find(g=>Math.hypot(g.x-f.x,g.z-f.z)<GV_VIGIL_R);if(!g)return 0;f.gvV=1;let n=0;
  for(const e of out||[])if(e.m&&!e.down&&e.m.rel&&e.m.rel[g.id]>0){e.m.mood=clamp((e.m.mood||0)+GV_VIGIL,0,100);n++}
  if(n){CAR.gvVg=(CAR.gvVg||0)+1;radio('m:'+mercName(out.find(e=>e.m&&e.m.rel&&e.m.rel[g.id]>0).m),'crew.gv_vigil',{name:g.n})}return n}
{const cs=cfStory;cfStory=function(out){const r=cs(out);const f=G&&G.cf;if(f&&!f.cold)gvVigil(f,out);return r}}
// tended by the locals: a grave near a town that likes you is looked after by the people there, so it never sits forgotten; near a town that hates you, nobody touches it
const GV_TOWN_R=500,GV_LIKED=20;
function gvTown(g){let b=null,d=1e9;for(const s of towns()){const k=Math.hypot(s.x-g.x,s.z-g.z);if(k<d){d=k;b=s}}return d<GV_TOWN_R?b:null}
function gvTended(g){const s=gvTown(g);return!!(s&&s.own&&s.own!=='you'&&(s.own==='relief'||rep(s.own)>=GV_LIKED))}
{const gw=gvWeek;gvWeek=function(day,crew){for(const g of CAR.graves||[]){const age=day-g.d;if(age>0&&age%GV_WEEK===0&&gvTended(g)&&!(g.fl!==undefined&&day-g.fl<=GV_RECENT)){g.fl=day;g.tend=(g.tend||0)+1}}return gw(day,crew)}}
{const gh=gvHTML;gvHTML=function(){let s=gh();for(const g of (CAR&&CAR.graves)||[])if(g.tend){const row=th('gv.row',{name:g.n,day:g.d});s=s.split(row).join(row+' '+chip(th('gv.tended'),'#7fb069'))}return s}}
