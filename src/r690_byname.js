// Round 690: asked for by name. When a ground team succeeds, the client remembers who led it. For the next three weeks, that client's jobs on the board ask for that crewmate. Send a team that includes them and the client pays a sixth more, and the crewmate is pleased to be wanted. Pass them over and the client simply forgets after a while.
const CBK_DAYS=21,CBK_BONUS=1/6;
function cbkNote(client,m){if(!CAR||!client||!m)return;CAR.cbk=CAR.cbk||{};CAR.cbk[client]={id:m.id,d:CAR.day||0}}
function cbkWant(client){const W=CAR&&CAR.cbk&&CAR.cbk[client];if(!W)return null;if((CAR.day||0)-W.d>CBK_DAYS){delete CAR.cbk[client];return null}const m=crewById(W.id);if(!m||m.st==='dead'){delete CAR.cbk[client];return null}return m}
function cbkMark(offers){let n=0;for(const o of offers||[]){const m=cbkWant(o.client);if(m){o.want=m.id;n++}else delete o.want}return n}
{const g0=genOffers;genOffers=function(){const r=g0.apply(this,arguments);if(CAR&&G.offers)cbkMark(G.offers);return r}}
{const s0=sendTeam;sendTeam=function(oid,ids){const o=G.offers.find(x=>x.id===oid);const n0=CAR&&CAR.teams?CAR.teams.length:0;const r=s0.apply(this,arguments);
  if(r&&o&&o.want&&(ids||[]).includes(o.want)){const T=CAR.teams[CAR.teams.length-1];if(T&&CAR.teams.length>n0){T.reward=Math.round(T.reward*(1+CBK_BONUS));T.byName=o.want;
    const m=crewById(o.want);if(m){m.mood=clamp((m.mood||0)+2,0,100);radio('m:'+mercName(m),'cbk.sent',{fac:facName(o.client)})}}}return r}}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=false;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id]))if(e.k==='hist.team_ok')ok=true;
  const L=crewById(T.crew[0]);if(ok&&L&&L.st!=='dead'&&T.client){cbkNote(T.client,L);if(T.byName===L.id){L.hist=L.hist||[];L.hist.push({d:CAR.day||0,k:'hist.cbk',v:{fac:facName(T.client)}})}}return res}}
function cbkHTML(){if(!CAR||!CAR.cbk)return'';const L=[];for(const f in CAR.cbk){const m=cbkWant(f);if(m)L.push(th('cbk.line',{name:mercName(m),fac:facName(f)}))}
  return L.length?'<div class="stat">'+th('cbk.title')+' '+L.join(' · ')+'</div>':''}
{const cr=TAB.crew;TAB.crew=()=>cr()+cbkHTML()}
{const a0=arcHTML;arcHTML=function(o){const s=a0.apply(this,arguments);const m=o&&o.want&&CAR?crewById(o.want):null;return m?s+'<p class="small">'+th('cbk.want',{name:mercName(m)})+'</p>':s}}
