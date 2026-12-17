// Camp gazette: once a week a storyteller (or, worse, a joker) pins a one-page paper to the mess door. It reports the week's real news. A joker's paper also has a gossip column, and somebody always ends up in it.
const GAZ_EVERY=7;
function gazLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function gazEditor(){const L=gazLive();return L.find(m=>m.quirk==='storyteller')||L.find(m=>m.quirk==='joker')||null}
function gazNews(){const s=CAR.gazSeen||{},n={lost:CAR.nwtLost||0,sky:(CAR.stgSky||[]).length,chl:CAR.chlPrev,flags:CAR.ispFlags||0,fix:CAR.lekFixes||0};let h={k:'gaz.h_quiet',v:{}};
  if(n.sky>(s.sky||0))h={k:'gaz.h_sky',v:{name:CAR.stgSky[n.sky-1].nm}};
  else if(n.lost>(s.lost||0))h={k:'gaz.h_theft',v:{cr:nf(n.lost-(s.lost||0))}};
  else if(n.chl!==undefined&&n.chl!==s.chl){const w=gazLive().find(m=>m.id===n.chl);if(w)h={k:'gaz.h_chili',v:{name:mercName(w)}}}
  else if(n.flags>(s.flags||0))h={k:'gaz.h_flag',v:{}};
  else if(n.fix>(s.fix||0))h={k:'gaz.h_roof',v:{}};
  CAR.gazSeen=n;return h}
function gazDaily(){if(!CAR)return'';const d=CAR.day||0,L=gazLive(),e=gazEditor();if(!e||L.length<3)return'';if(CAR.gazDay===undefined){CAR.gazDay=d;gazNews();return''}if(d-CAR.gazDay<GAZ_EVERY)return'';
  CAR.gazDay=d;CAR.gazN=(CAR.gazN||0)+1;const h=gazNews();e.mood=clamp((e.mood||0)+1,0,100);for(const m of L)if(m!==e&&m.trait==='sharp')m.mood=clamp((m.mood||0)+1,0,100);
  let gos=null;if(e.quirk==='joker'){const T=L.filter(m=>m.quirk!=='joker').sort((a,b)=>(b.mood||0)-(a.mood||0));gos=T[0]||null;if(gos){gos.mood=clamp((gos.mood||0)-1,0,100);for(const m of L)if(m.quirk==='joker')m.mood=clamp((m.mood||0)+1,0,100)}}
  CAR.gazLast={n:CAR.gazN,k:h.k,v:h.v,ed:mercName(e),gos:gos?mercName(gos):null,gid:gos?gos.id:null};radio('m:'+mercName(e),'crew.gaz_out',{});return gos?'gossip':'paper'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gazD===CAR.day)return;if(CAR.gazD!==undefined)gazDaily();CAR.gazD=CAR.day}}
function gazHTML(){const g=CAR&&CAR.gazLast;if(!g)return'';return'<div class="stat">'+th('gaz.title',{n:g.n,ed:g.ed})+' '+th(g.k,g.v)+(g.gos?' '+th('gaz.gossip',{name:g.gos}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gazHTML()}
// Round 531: you can tear the gossip column off the door before most people see it, and a storyteller's paper runs a letters page where the homesick get to write home in print.
function gazTear(){const g=CAR&&CAR.gazLast;if(!g||!g.gos||g.torn)return'none';if((CAR.day||0)-(CAR.gazDay||0)>1)return'late';const L=gazLive(),v=L.find(m=>m.id===g.gid);if(v)v.mood=clamp((v.mood||0)+1,0,100);
  for(const m of L)if(m.quirk==='joker')m.mood=clamp((m.mood||0)-2,0,100);g.torn=true;radio('pilot','pilot.gaz_torn',{});return''}
function gazLetters(){const e=gazEditor();if(!e||e.quirk!=='storyteller')return 0;let n=0;for(const m of gazLive())if(m.quirk==='homesick'){m.mood=clamp((m.mood||0)+1,0,100);n++}return n}
{const og=gazDaily;gazDaily=function(){const r=og();if(r==='paper'||r==='gossip')CAR.gazLast.let=gazLetters();return r}}
{const oh=gazHTML;gazHTML=function(){const g=CAR&&CAR.gazLast;let h=oh();if(!h)return h;if(g.let)h=h.replace(/<\/div>$/,' '+th('gaz.letters',{count:g.let})+'</div>');
  if(g.gos&&!g.torn&&(CAR.day||0)-(CAR.gazDay||0)<=1)h=h.replace(/<\/div>$/,' '+B(th('gaz.tear'),()=>{gazTear();renderUI()},{k:'gazt'})+'</div>');if(g.torn)h=h.replace(/<\/div>$/,' '+th('gaz.torn')+'</div>');return h}}
