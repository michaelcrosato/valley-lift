// ---------------------------------------------------------------- the dead: how you say goodbye, a wall at the base with their names, and who they leave their things to
const NO_RITES=['hist.mole_shot','hist.mole_found_out'];
{const md=mercDies;mercDies=function(m,why){let fr=null,best=40;for(const o of CAR.crew)if(o!==m&&o.st!=='dead'&&(o.rel[m.id]||0)>best){best=o.rel[m.id];fr=o}
  md(m,why);if(NO_RITES.includes(why))return;const home=m.home||(pick(towns())||{}).id;
  addDecision('funeral',{name:mercName(m),place:home?siteName(home):'',cr:nf(600)},{n1:m.n1,n2:m.n2,home,fr:fr&&fr.id,d:CAR.day},['bury','home','burn']);
  if(fr){fr.mood=clamp(fr.mood+5,0,100);fr.hist.push({d:CAR.day,k:'hist.inherited',v:{name:mercName(m)}});logE('log.will',{name:mercName(m),friend:mercName(fr)})}}}
const fname=d=>tn(d.n1)+' '+tn(d.n2);
EVR.funeral=(o,d)=>{const fr=d.fr&&crewById(d.fr);
  if(o==='bury'){CAR.wall=CAR.wall||[];CAR.wall.push({n1:d.n1,n2:d.n2,d:d.d,fr:d.fr});moodAll(4);if(fr)fr.mood=clamp(fr.mood+10,0,100);deed('honor',1)}
  else if(o==='home'){money(-Math.min(CAR.cr,600));const s=d.home&&SITE[d.home];if(s&&FAC[s.own])addRep(s.own,2,true);moodAll(6);if(fr)fr.mood=clamp(fr.mood+8,0,100);deed('mercy',1);logE('log.sent_home',{name:fname(d),place:s?siteName(s.id):''})}
  else{moodAll(-6);if(fr){fr.mood=clamp(fr.mood-10,0,100);fr.loy=clamp((fr.loy||40)-10,0,100)}deed('ruth',1)}};
// every thirty days, the people who knew them remember
function wallDay(){const W=CAR.wall;if(!W||!W.length)return;for(const x of W){if(CAR.day===x.d||(CAR.day-x.d)%30)continue;const fr=x.fr&&crewById(x.fr);if(fr)fr.mood=clamp(fr.mood+3,0,100);logE('log.anniv',{name:fname(x),count:Math.round((CAR.day-x.d)/30)})}}
function wallRespect(){if(!CAR.wall||!CAR.wall.length||CAR.wallDay===CAR.day)return false;CAR.wallDay=CAR.day;for(const m of CAR.crew)if(m.st!=='dead'&&!m.away)m.mood=clamp(m.mood+2,0,100);return true}
function wallHTML(){const W=CAR.wall;if(!W||!W.length)return'';return`<h3>${th('wall.title')}</h3><div class="item"><p class="small">${W.slice(-16).map(x=>esc(fname(x))+' <span class="dim">'+th('wall.day',{n:x.d})+'</span>').join(' · ')}</p>`+
  B(th('wall.respect'),()=>{wallRespect();renderUI()},{k:'mresp',off:CAR.wallDay===CAR.day})+'</div>'}
{const bb=TAB.base;TAB.base=()=>bb()+wallHTML()}
