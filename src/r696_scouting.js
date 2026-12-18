// Round 696: scouting ahead. Every job on the board has ground you can't see from the office: sometimes quiet, often the usual trouble, sometimes a camp already on alert. That shapes how a ground team fares whether you know it or not. From the team picker you can pay a scout to look first. It costs a twentieth of the pay, half that when a sharp-eyed crewmate is free to point the way. A scouted job shows what was found on the board, and a team that knows the camp is on alert prepares for it and claws some of the odds back.
const TSC_K={quiet:.04,usual:0,alert:-.06},TSC_PREP=.03;
function tscRoll(o){if(!o||o.lay)return o&&o.lay;const r=Math.random();o.lay=r<.3?'quiet':r<.8?'usual':'alert';return o.lay}
function tscEdge(o){if(!o||!o.lay||!(o.lay in TSC_K))return 0;let e=TSC_K[o.lay];if(o.tsc&&o.lay==='alert')e+=TSC_PREP;return e}
function tscCost(o){if(!o)return 0;let c=Math.max(50,Math.round((o.reward||0)*.05/50)*50);if(CAR&&teamFree().some(m=>m.trait==='sharp'))c=Math.round(c/2);return c}
function tscDo(o){if(!CAR||!o||o.tsc||!o.lay)return false;const c=tscCost(o);if(!canPay(c))return false;money(-c);o.tsc=1;radio('ops','tsc.r_'+o.lay,{fac:facName(o.client),job:offerTitle(o)});return o.lay}
{const g0=genOffers;genOffers=function(){const r=g0.apply(this,arguments);if(CAR&&G&&G.offers)for(const o of G.offers)tscRoll(o);return r}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);if(!(ids||[]).length)return c;const e=tscEdge(o);return e?clamp(c+e,.1,.95):c}}
{const tp0=tpbLines;tpbLines=function(o,ids){const L=tp0.apply(this,arguments);if((ids||[]).length&&o&&o.tsc&&o.lay!=='usual')L.push(th(o.lay==='quiet'?'tpb.tsc_quiet':'tpb.tsc_alert'));return L}}
function tscHTML(o){if(!o||!o.lay)return'';if(o.tsc)return'<p class="small">'+th('tsc.'+o.lay)+'</p>';const c=tscCost(o);
  return'<p class="small dim">'+th('tsc.note')+' '+B(th('tsc.btn',{cr:nf(c)}),()=>{tscDo(o);renderUI()},{k:'tsc'+o.id,off:!canPay(c)})+'</p>'}
{const s0=SCR.team;SCR.team=function(s){const h=s0.apply(this,arguments);const o=G&&G.offers?G.offers.find(x=>x.id===s.o):null;if(!o||!o.lay)return h;
  const mark='<div class="row">';const i=h.lastIndexOf(mark);if(i<0)return h;return h.slice(0,i)+tscHTML(o)+h.slice(i)}}
{const a0=arcHTML;arcHTML=function(o){const s=a0.apply(this,arguments);return o&&o.tsc&&o.lay?s+'<p class="small">'+th('tsc.'+o.lay)+'</p>':s}}
