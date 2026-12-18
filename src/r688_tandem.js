// Round 688: teamwork. Two crew who pull off three ground jobs together learn each other's habits, and any team that has them both gets a small edge (three such pairs at most count). The reverse holds too: two crew who dislike each other cost a team when you send them out together, so it pays to think about who goes with whom.
const TDM_NEED=3,TDM_BONUS=.02,TDM_CAP=.06,TDM_FRICT=.03;
function tdmKey(a,b){return a<b?a+'|'+b:b+'|'+a}
function tdmPairs(ms){const P=[];for(let i=0;i<ms.length;i++)for(let j=i+1;j<ms.length;j++)P.push([ms[i],ms[j]]);return P}
function tdmGain(ms){CAR.tdm=CAR.tdm||{};const out=[];for(const [a,b] of tdmPairs(ms.filter(m=>m.st!=='dead'))){const k=tdmKey(a.id,b.id);CAR.tdm[k]=(CAR.tdm[k]||0)+1;
  if(CAR.tdm[k]===TDM_NEED){for(const m of [a,b]){m.mood=clamp((m.mood||0)+2,0,100);m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.tdm',v:{name:mercName(m===a?b:a)}})}radio('m:'+mercName(a),'tdm.click',{name:mercName(b)});out.push(k)}}return out}
function tdmFoes(a,b){return(a.rel[b.id]||0)<=-20||(b.rel[a.id]||0)<=-20}
function tdmAdj(ms){const T=CAR.tdm||{};let good=0,bad=0;for(const [a,b] of tdmPairs(ms)){if((T[tdmKey(a.id,b.id)]||0)>=TDM_NEED)good+=TDM_BONUS;if(tdmFoes(a,b))bad+=TDM_FRICT}return Math.min(TDM_CAP,good)-bad}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=false;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id]))if(e.k==='hist.team_ok')ok=true;
  if(ok)tdmGain(T.crew.map(crewById).filter(Boolean));return res}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);const ms=(ids||[]).map(crewById).filter(Boolean);if(ms.length<2)return c;const b=tdmAdj(ms);return b?clamp(c+b,.1,.95):c}}
function tdmHTML(){if(!CAR)return'';const T=CAR.tdm||{};const live=CAR.crew.filter(m=>m.st!=='dead');const good=[],bad=[];
  for(const [a,b] of tdmPairs(live)){if((T[tdmKey(a.id,b.id)]||0)>=TDM_NEED)good.push(th('tdm.pair',{a:mercName(a),b:mercName(b)}));if(tdmFoes(a,b))bad.push(th('tdm.pair',{a:mercName(a),b:mercName(b)}))}
  if(!good.length&&!bad.length)return'';return'<div class="stat">'+(good.length?th('tdm.good')+' '+good.slice(0,6).join(', '):'')+(good.length&&bad.length?'<br>':'')+(bad.length?th('tdm.bad')+' '+bad.slice(0,6).join(', '):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tdmHTML()}
