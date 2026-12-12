// ---------------------------------------------------------------- faction stories: three special jobs for each faction that trusts you enough
const FARC={auth:['troops','strike','hunt'],front:['smuggle','convoy','hunt'],corv:['supply','escort','smuggle'],relief:['supply','extract','extract'],salt:['smuggle','recon','strike']};
const FARC_REP=[15,30,45];
const arcCh=f=>CAR&&CAR.arc?CAR.arc[f]||0:0;
const arcK=f=>CAR&&CAR.arcDone&&CAR.arcDone[f]?1.15:1;
function arcOffers(){if(!CAR||!G.offers)return;for(const f of FACS){const ch=arcCh(f);if(ch>=3||rep(f)<FARC_REP[ch]||G.offers.some(o=>o.arc===f)||G.mission&&G.mission.arc===f)continue;
  let o=null;for(const ty of [FARC[f][ch]].concat(JOBS)){o=makeOffer(ty,{client:f});if(o)break}if(!o)continue;
  o.arc=f;o.ach=ch;o.reward=Math.round(o.reward*2/10)*10;for(const k in o.rep)o.rep[k]=Math.round(o.rep[k]*1.5);o.loot=Math.max(o.loot||0,.4);G.offers.unshift(o)}}
function arcDone(m){if(!m.arc)return;const f=m.arc;CAR.arc=CAR.arc||{};CAR.arc[f]=(m.ach||0)+1;ldrOp(f,8);logE('log.arc',{fac:facName(f),n:CAR.arc[f]});
  radio('ldr:'+f,'arc.'+f+'.done'+m.ach);
  if(CAR.arc[f]>=3){CAR.arcDone=CAR.arcDone||{};CAR.arcDone[f]=1;const it=rollItem(CAR.pilot.lvl+2,{r:4});gainItem(it);addRep(f,10);logE('log.arc_end',{fac:facName(f)})}
  saveCareer()}
function arcHTML(o){if(!o.arc)return'';return`<div class="tags">${chip(th('arc.chip',{n:o.ach+1}),'#ffd35a')}</div><p class="small"><i>${th('arc.'+o.arc+'.'+o.ach)}</i></p>`}
function arcListHTML(){if(!CAR)return'';let h=`<h3>${th('arc.title')}</h3><div class="grid2">`;
  for(const f of FACS){const ch=arcCh(f);h+=`<div class="item"><div class="tags">${facChip(f)}${chip(th(ch>=3?'arc.finished':'arc.progress',{n:ch}),ch>=3?'#9effb0':'#d9ddd2')}</div><p class="small dim">${ch>=3?th('arc.reward'):th('arc.need',{rep:FARC_REP[ch]})}</p></div>`}
  return h+'</div>'}
