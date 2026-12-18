// Round 701: overwatch. While a ground team is out, the place they're working shows on the map. Fly over them and stay overhead for twenty seconds, and having a helicopter above them steadies the team and rattles whoever they're up against, which helps their odds once per job. It gives the pilot a reason to fly while the teams work, and the crew notice who came.
const TOV_R=400,TOV_T=20,TOV_EDGE=.08;
function tovSpot(o){for(const p of [o&&o.src,o&&o.dest])if(p&&isFinite(p.x)&&isFinite(p.z))return{x:p.x,z:p.z};return null}
function tovMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.tov);if(!CAR||!CAR.teams)return;for(const T of CAR.teams)if(T.tov&&!T.tov.done)G.marks.push({x:T.tov.x,z:T.tov.z,k:'mark.tov',tov:1})}
function tovStep(T,h,dt){if(!T||!T.tov||T.tov.done||!h||!h.alive||h.onGround)return false;if(Math.hypot(T.tov.x-h.x,T.tov.z-h.z)>TOV_R)return false;
  T.tov.t=(T.tov.t||0)+dt;if(T.tov.t<TOV_T)return false;T.tov.done=1;T.ch=clamp(T.ch+TOV_EDGE,.1,.95);
  for(const m of T.crew.map(crewById).filter(Boolean)){m.mood=clamp((m.mood||0)+1,0,100)}const L=crewById(T.crew[0]);radio(L?'m:'+mercName(L):'ops','tov.thanks',{});tovMarks();return true}
{const s0=sendTeam;sendTeam=function(oid,ids){const o=G.offers.find(x=>x.id===oid);const n0=CAR&&CAR.teams?CAR.teams.length:0;const r=s0.apply(this,arguments);
  if(r&&o&&CAR.teams.length>n0){const T=CAR.teams[CAR.teams.length-1];const p=tovSpot(o);if(p){T.tov={x:p.x,z:p.z,t:0};tovMarks()}}return r}}
{const u0=updTeams;updTeams=function(dt){const n0=CAR&&CAR.teams?CAR.teams.length:0;if(CAR&&CAR.teams&&state==='play')for(const T of CAR.teams)tovStep(T,HL,dt);const r=u0.apply(this,arguments);
  if(G&&(!G.tovM||(CAR&&CAR.teams?CAR.teams.length:0)!==n0)){G.tovM=1;tovMarks()}return r}}
