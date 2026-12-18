// Round 704: taste in work. Every crewmate has one kind of ground job they enjoy and one they'd rather not do. Send them on the work they like and they go out happier and try a bit harder; send them on the work they dislike and they grumble and drag their feet a little, though old hands don't let it show. The team picker says who likes or dislikes the job in front of you.
const TFV_EDGE=.01;
function tfvTypes(){return Object.keys(TEAM_HARD)}
function tfvSeed(m){const s=String(m&&m.id||0);let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h}
function tfvLike(m){const T=tfvTypes();return T[tfvSeed(m)%T.length]}
function tfvHate(m){const T=tfvTypes();return T[(tfvSeed(m)+1+(tfvSeed(m)>>>4)%(T.length-1))%T.length]}
function tfvOf(m,type){if(!m||!type)return 0;if(tfvLike(m)===type)return 1;if(tfvHate(m)===type&&m.quirk!=='veteran')return-1;return 0}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);if(!o||!(ids||[]).length)return c;let e=0;for(const m of ids.map(crewById).filter(Boolean))e+=tfvOf(m,o.type)*TFV_EDGE;return e?clamp(c+e,.1,.95):c}}
{const s0=sendTeam;sendTeam=function(oid,ids){const o=G.offers.find(x=>x.id===oid);const n0=CAR&&CAR.teams?CAR.teams.length:0;const r=s0.apply(this,arguments);
  if(r&&o&&CAR.teams.length>n0){const T=CAR.teams[CAR.teams.length-1];for(const m of T.crew.map(crewById).filter(Boolean)){const f=tfvOf(m,o.type);if(f)m.mood=clamp((m.mood||0)+f,0,100)}}return r}}
{const tp0=tpbLines;tpbLines=function(o,ids){const L=tp0.apply(this,arguments);if(!o||!(ids||[]).length)return L;for(const m of ids.map(crewById).filter(Boolean)){const f=tfvOf(m,o.type);if(f)L.push(th(f>0?'tpb.tfv_like':'tpb.tfv_hate',{name:mercName(m)}))}return L}}
