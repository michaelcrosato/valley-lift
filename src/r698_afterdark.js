// Round 698: after dark. The team picker has a switch to send the team out at night. Quiet work goes better in the dark: smuggling, strikes, recon, hunts and extractions. Work that needs to be seen or needs daylight goes worse: supply runs, troop drops, escorts and convoys. A night job is harder on the body, so the team comes home more tired.
const TNT_GOOD=['smuggle','strike','recon','hunt','extract'],TNT_UP=.05,TNT_DOWN=.04,TNT_FAT=10;
function tntEdge(o){if(!o||!o.type)return 0;return TNT_GOOD.includes(o.type)?TNT_UP:-TNT_DOWN}
function tntToggle(){if(!CAR)return false;CAR.tnt=!CAR.tnt;return CAR.tnt}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);if(!CAR||!CAR.tnt||!(ids||[]).length)return c;return clamp(c+tntEdge(o),.1,.95)}}
{const s0=sendTeam;sendTeam=function(oid,ids){const n0=CAR&&CAR.teams?CAR.teams.length:0;const r=s0.apply(this,arguments);
  if(r&&CAR.tnt&&CAR.teams.length>n0){const T=CAR.teams[CAR.teams.length-1];T.tnt=1;for(const m of T.crew.map(crewById).filter(Boolean))m.fat=clamp((m.fat||0)+TNT_FAT,0,100)}return r}}
{const tp0=tpbLines;tpbLines=function(o,ids){const L=tp0.apply(this,arguments);if((ids||[]).length&&CAR&&CAR.tnt&&o&&o.type)L.push(th(tntEdge(o)>0?'tpb.tnt_good':'tpb.tnt_bad'));return L}}
function tntHTML(){if(!CAR)return'';return'<p class="small">'+th(CAR.tnt?'tnt.on':'tnt.off')+' '+B(th(CAR.tnt?'tnt.stop':'tnt.start'),()=>{tntToggle();renderUI()},{k:'tnt'})+'</p>'}
{const s0=SCR.team;SCR.team=function(s){const h=s0.apply(this,arguments);const o=G&&G.offers?G.offers.find(x=>x.id===s.o):null;if(!o)return h;
  const mark='<div class="row">';const i=h.lastIndexOf(mark);if(i<0)return h;return h.slice(0,i)+tntHTML()+h.slice(i)}}
