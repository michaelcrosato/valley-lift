// Round 691: hazard pay. You can promise the crew a cut for dangerous ground work: strikes, hunts, convoys, war jobs and anything marked hot. With hazard pay on, sending a team on such a job costs a tenth of its reward up front, but the team is pleased and tries a little harder. With it off, the greedy grumble every time you send them into danger for the usual wage.
const HZP_CUT=.1,HZP_EDGE=.03;
function hzpRisky(o){return!!o&&(!!(o.hot||o.risky||o.war)||(TEAM_HARD[o.type]||0)>=.14)}
function hzpToggle(){if(!CAR)return false;CAR.hzp=!CAR.hzp;return CAR.hzp}
function hzpSend(o,ms){if(!CAR||!hzpRisky(o)||!ms.length)return'safe';if(CAR.hzp){const cost=Math.round((o.reward||0)*HZP_CUT);if(canPay(cost)){money(-cost);for(const m of ms)m.mood=clamp((m.mood||0)+2,0,100);return'paid'}return'broke'}
  let g=0;for(const m of ms)if(m.trait==='greedy'){m.mood=clamp((m.mood||0)-2,0,100);g++}if(g)radio('m:'+mercName(ms.find(m=>m.trait==='greedy')),'hzp.grumble',{});return'unpaid'}
{const s0=sendTeam;sendTeam=function(oid,ids){const o=G.offers.find(x=>x.id===oid);const n0=CAR&&CAR.teams?CAR.teams.length:0;const r=s0.apply(this,arguments);
  if(r&&o&&CAR.teams.length>n0){const T=CAR.teams[CAR.teams.length-1];const res=hzpSend(o,T.crew.map(crewById).filter(Boolean));if(res==='paid')T.hzp=1;else if(res==='broke'){T.ch=clamp(T.ch-HZP_EDGE,.1,.95);radio('ops','hzp.broke',{})}}return r}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);if(!CAR||!CAR.hzp||!hzpRisky(o)||!(ids||[]).length)return c;return clamp(c+HZP_EDGE,.1,.95)}}
function hzpHTML(){if(!CAR)return'';return'<div class="stat">'+th(CAR.hzp?'hzp.on':'hzp.off')+' '+B(th(CAR.hzp?'hzp.stop':'hzp.start'),()=>{hzpToggle();renderUI()},{k:'hzp'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hzpHTML()}
