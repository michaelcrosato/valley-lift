// Round 699: left behind. When a ground team's job falls apart, someone sometimes gets separated in the scramble and doesn't make it back with the others. They show up on the map. Fly out, land beside them and bring them home, and they won't forget it. Leave them and they walk back on their own after three days, worn out, unhappy and sometimes hurt on the way.
const TSG_CH=.3,TSG_DAYS=3,TSG_R=35;
function tsgList(){return CAR?CAR.crew.filter(m=>m.tsg&&m.st!=='dead'):[]}
function tsgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.tsg);for(const m of tsgList())G.marks.push({x:m.tsg.x,z:m.tsg.z,k:'mark.tsg',tsg:1})}
function tsgLeave(ms,r){if(!CAR)return null;if((r===undefined?Math.random():r)>=TSG_CH)return null;const left=(ms||[]).filter(m=>m&&m.st!=='dead'&&!m.tsg);if(!left.length)return null;
  const m=pick(left);const s=pick(SITES.filter(s=>s.type!=='base'));const spot=s&&landSpot(s.x,s.z,rnd(300,600));if(!spot)return null;
  m.away=1;m.tsg={x:spot.x,z:spot.z,d:CAR.day||0};tsgMarks();radio('ops','tsg.lost',{name:mercName(m)});return m}
function tsgHome(m,how){if(!m||!m.tsg)return false;delete m.tsg;m.away=0;m.hist=m.hist||[];
  if(how==='picked'){m.mood=clamp((m.mood||0)+6,0,100);m.hist.push({d:CAR.day||0,k:'hist.tsg_picked'});radio('m:'+mercName(m),'tsg.thanks',{})}
  else{m.mood=clamp((m.mood||0)-4,0,100);m.fat=clamp((m.fat||0)+30,0,100);if(m.st==='ok'&&Math.random()<.3){m.st='hurt';m.hp=30;m.hurtT=0}m.hist.push({d:CAR.day||0,k:'hist.tsg_walked'});radio('ops','tsg.walked',{name:mercName(m)})}
  tsgMarks();return how}
function tsgDay(){let n=0;for(const m of tsgList())if((CAR.day||0)-m.tsg.d>=TSG_DAYS){tsgHome(m,'walked');n++}return n}
function tsgAction(h){if(!h||!CAR||!landedOK(h))return null;const m=tsgList().find(m=>Math.hypot(m.tsg.x-h.x,m.tsg.z-h.z)<TSG_R);if(!m)return null;if(freeSeats(h)<1)return null;
  return{k:'act.tsg_board',v:{name:mercName(m)},fn:()=>{tsgHome(m,'picked');saveCareer()}}}
{const ia0=interactAction;interactAction=function(){const a=ia0.apply(this,arguments);if(a)return a;const h=HL;if(!h||!h.alive||state!=='play')return null;return tsgAction(h)}}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let fail=false;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id]))if(e.k==='hist.team_fail')fail=true;if(fail)tsgLeave(ms);return res}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(G&&!G.tsgM){G.tsgM=1;tsgMarks()}if(CAR.tsgD===CAR.day)return;if(CAR.tsgD!==undefined)tsgDay();CAR.tsgD=CAR.day}}
function tsgHTML(){const L=tsgList();if(!L.length)return'';return'<div class="stat">'+th('tsg.title')+' '+L.map(m=>th('tsg.line',{name:mercName(m)})).join(' · ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tsgHTML()}
