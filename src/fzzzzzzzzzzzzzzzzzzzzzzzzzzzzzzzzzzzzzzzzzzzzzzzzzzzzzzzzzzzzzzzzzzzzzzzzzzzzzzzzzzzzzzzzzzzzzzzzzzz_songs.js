// songs: a crew in fair spirits sings in the evenings, led by whoever likes an audience. The fallen get a lament, and the crew sings them back
const SN_P=.4,SN_MOOD=50;
function snSongs(){return CAR.snSongs||(CAR.snSongs=[])}
function snLead(live){return live.find(m=>m.quirk==='storyteller')||live.find(m=>m.quirk==='joker')||live.find(m=>m.quirk==='romantic')||null}
function snDaily(roll){if(!CAR)return null;const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');if(live.length<3)return null;
  if(live.reduce((a,m)=>a+(m.mood||0),0)/live.length<SN_MOOD)return null;if((roll===undefined?Math.random():roll)>SN_P)return null;
  const L=snLead(live),S=snSongs(),la=S.filter(s=>s.k==='lament'),song=la.length&&(roll===undefined?Math.random():roll)<.5?la[(Math.random()*la.length)|0]:null;
  for(const m of live)m.mood=clamp((m.mood||0)+1,0,100);
  if(L)radio('m:'+mercName(L),song?'crew.sn_lament':'crew.sn_sing',{name:song?song.who:''});else radio('ops',song?'ops.sn_lament':'ops.sn_sing',{name:song?song.who:''});
  CAR.snLast=CAR.day;return{lead:L,song}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.snD===CAR.day)return;if(CAR.snD!==undefined)snDaily();CAR.snD=CAR.day}}
function snLament(m){if(!m||!CAR)return null;const s={k:'lament',who:mercName(m),day:CAR.day};snSongs().push(s);if(snSongs().length>12)snSongs().shift();return s}
{const md=mercDies;mercDies=function(m,...a){const r=md(m,...a);try{snLament(m)}catch(e){}return r}}
function snHTML(){if(!CAR)return'';const S=snSongs();if(!S.length)return'';return'<div class="stat">'+th('sn.title')+' '+S.map(s=>chip(t('sn.k.'+s.k,{name:s.who}),'#9ac')).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+snHTML()}
// every ten jobs the crew make up a new verse about the pilot's exploits. A ballad lifts them more than a plain singalong
const SN_VERSE=10;
function snBallad(){if(!CAR||!CAR.st)return null;const j=CAR.st.jobs||0;if(CAR.snJobs===undefined){CAR.snJobs=j;return null}if(j-CAR.snJobs<SN_VERSE)return null;CAR.snJobs=j;
  const s={k:'ballad',who:(CAR.pilot&&CAR.pilot.name)||'',n:j,day:CAR.day};snSongs().push(s);if(snSongs().length>12)snSongs().shift();radio('ops','ops.sn_ballad',{count:j});return s}
{const sd=snDaily;snDaily=function(roll){snBallad();const r=sd(roll);if(r){const b=snSongs().filter(s=>s.k==='ballad');if(b.length&&!r.song){r.song=b[b.length-1];for(const m of CAR.crew||[])if(m&&m.st!=='dead')m.mood=clamp((m.mood||0)+1,0,100)}}return r}}
// three nights of singing in a row is too much for the loners
function snTired(){if(!CAR)return 0;CAR.snRun=(CAR.snPrev===CAR.day-1?(CAR.snRun||0):0)+1;CAR.snPrev=CAR.day;if(CAR.snRun<3)return 0;let n=0,who=null;
  for(const m of CAR.crew||[])if(m&&m.st!=='dead'&&m.quirk==='loner'){m.mood=clamp((m.mood||0)-2,0,100);n++;who=who||m}if(who)radio('m:'+mercName(who),'crew.sn_tired',{});return n}
{const sd=snDaily;snDaily=function(roll){const r=sd(roll);if(r)snTired();return r}}
// you can call quiet hours: no singing. Loners are grateful; the ones who lead the songs are not
function snQuiet(on){if(!CAR)return'none';on=!!on;if(!!CAR.snQuiet===on)return'same';CAR.snQuiet=on;
  for(const m of CAR.crew||[]){if(!m||m.st==='dead')continue;const d=m.quirk==='loner'?(on?2:-1):(m.quirk==='storyteller'||m.quirk==='joker')?(on?-3:2):0;if(d)m.mood=clamp((m.mood||0)+d,0,100)}
  radio('pilot',on?'pilot.sn_quiet':'pilot.sn_loud',{});saveCareer&&saveCareer();return''}
{const sd=snDaily;snDaily=function(roll){if(CAR&&CAR.snQuiet)return null;return sd(roll)}}
{const sh=snHTML;snHTML=function(){const h=sh();if(!CAR||(CAR.crew||[]).filter(m=>m&&m.st!=='dead').length<3)return h;
  return h+'<div class="stat">'+B(th(CAR.snQuiet?'sn.loud':'sn.quiet'),()=>{snQuiet(!CAR.snQuiet);renderUI()},{k:'snq'})+'</div>'}}
