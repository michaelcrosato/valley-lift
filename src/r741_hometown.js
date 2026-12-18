// Round 741: hometowns. Every crewmate comes from one of the valley's towns. Land there and they get an afternoon with their people, which lifts their spirits (once every ten days each). Folk in a town trade a little more kindly with the outfit that employs their own. And if a crewmate's hometown falls to a faction that doesn't like you, they take it hard.
const THT_GAP=10,THT_JOY=6,THT_K=.03,THT_MAX=2,THT_FALL=-8;
function thtTowns(){return SITES.filter(s=>s.type==='town').sort((a,b)=>a.id<b.id?-1:1)}
function thtOf(m){if(!m)return null;if(m.home&&SITE[m.home]&&SITE[m.home].type==='town')return m.home;const T=thtTowns();if(!T.length)return null;let h=0;const k=String(m.id);for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;m.home=T[Math.abs(h)%T.length].id;return m.home}
function thtCrew(sid){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&thtOf(m)===sid)}
function thtCount(sid){return Math.min(THT_MAX,thtCrew(sid).length)}
function thtVisit(sid){if(!CAR)return 0;const d=CAR.day||0;let n=0;for(const m of thtCrew(sid)){if(m.away)continue;if(m.thtV!==undefined&&d-m.thtV<THT_GAP)continue;m.thtV=d;m.mood=clamp(m.mood+THT_JOY,0,100);n++;radio('ops','tht.visit',{name:mercName(m),place:siteName(sid)})}return n}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);if(!s||!s.id||!CAR)return k;const n=thtCount(s.id);return n?k*(1-THT_K*n):k}}
function thtFall(id,f){if(!CAR||!SITE[id]||!f||f==='you'||!FAC[f]||rep(f)>=0)return 0;let n=0;for(const m of thtCrew(id)){m.mood=clamp(m.mood+THT_FALL,0,100);n++;radio('ops','tht.fallen',{name:mercName(m),place:siteName(id),fac:facName(f)})}return n}
{const so0=setOwner;setOwner=function(s,f,why){const id=s&&s.id||s,was=SITE[id]&&SITE[id].own;const r=so0.apply(this,arguments);if(was!==f)thtFall(id,f);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play'||!HL||!HL.alive)return;if((G.thtT=(G.thtT||0)-dt)>0)return;G.thtT=1;if(!landedOK(HL))return;
  for(const s of thtTowns())if(Math.hypot(s.x-HL.x,s.z-HL.z)<320){thtVisit(s.id);break}}}
function thtHTML(){if(!CAR||!CAR.crew||!CAR.crew.length)return'';let h='<h3>'+th('tht.title')+'</h3><div class="item"><p class="small">'+th('tht.line')+'</p>';
  for(const m of CAR.crew){if(!m||m.st==='dead')continue;const sid=thtOf(m);if(sid)h+='<p class="small">'+th('tht.row',{name:mercName(m),place:siteName(sid)})+'</p>'}
  return h+'</div>'}
{const cr0=TAB.crew;TAB.crew=()=>cr0()+thtHTML()}
