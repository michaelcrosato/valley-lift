// Round 689: who leads the team. The first crewmate you pick for a ground job leads it. Leaders differ: a veteran or a sharp mind steadies a team, a hothead is good for a strike or a hunt but poor elsewhere, and a loner leads badly. A leader with three wins behind them is proven and adds a little more. A failed job weighs on the leader, and a hothead who leads a failure loses some of the team's goodwill.
const TLD_PROVEN=3;
function tldEdge(m,type){if(!m)return 0;let e=0;if(m.quirk==='veteran')e+=.03;if(m.trait==='sharp')e+=.02;if(m.quirk==='loner')e-=.02;
  if(m.quirk==='hothead')e+=(type==='strike'||type==='hunt')?.02:-.02;if((m.lvl||1)>=3)e+=.01;if((m.tldW||0)>=TLD_PROVEN)e+=.02;return Math.round(e*1000)/1000}
function tldAfter(T,ok){const ms=T.crew.map(crewById).filter(Boolean);if(ms.length<2)return null;const L=crewById(T.crew[0]);if(!L||L.st==='dead')return null;
  if(ok){L.tldW=(L.tldW||0)+1;if(L.tldW===TLD_PROVEN){L.hist=L.hist||[];L.hist.push({d:CAR.day||0,k:'hist.tld_proven'});L.mood=clamp((L.mood||0)+3,0,100);radio('m:'+mercName(L),'tld.proven',{})}return'ok'}
  L.mood=clamp((L.mood||0)-2,0,100);if(L.quirk==='hothead')for(const m of ms)if(m!==L)m.rel[L.id]=clamp((m.rel[L.id]||0)-1,-100,100);return'fail'}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=null;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id])){if(e.k==='hist.team_ok')ok=true;else if(e.k==='hist.team_fail'&&ok===null)ok=false}
  if(ok!==null)tldAfter(T,ok);return res}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);if(!ids||ids.length<2||!o)return c;const e=tldEdge(crewById(ids[0]),o.type);return e?clamp(c+e,.1,.95):c}}
function tldHTML(){if(!CAR)return'';const P=CAR.crew.filter(m=>(m.tldW||0)>=TLD_PROVEN&&m.st!=='dead');const best=CAR.crew.filter(m=>m.st==='ok').map(m=>[m,tldEdge(m,'')]).sort((a,b)=>b[1]-a[1])[0];
  if(!best)return'';return'<div class="stat">'+th('tld.hint',{name:mercName(best[0])})+(P.length?'<br>'+th('tld.proven_list')+' '+P.map(mercName).join(', '):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tldHTML()}
