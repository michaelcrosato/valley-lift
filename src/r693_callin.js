// Round 693: teams call in. Halfway through some ground jobs the team radios home with a decision. Either things are going badly (bring them home now for part of the pay and no further risk, or tell them to push on at worse odds for a little more), or there's a chance at more money (push for a bigger payout at somewhat worse odds, or tell them to stick to the job). If you don't answer, they carry on as they were.
const TCI_CHANCE=.3;
function tciRoll(T,r){if(T.tciDone)return null;T.t0=T.t0||T.t;if(T.t>T.t0/2)return null;T.tciDone=1;if(r>=TCI_CHANCE)return null;
  const ms=T.crew.map(crewById).filter(Boolean);if(!ms.length)return null;T.tci=r<TCI_CHANCE/2?'trouble':'chance';radio('m:'+mercName(ms[0]),'tci.'+T.tci,{job:tTitle(T)});return T.tci}
{const u0=updTeams;updTeams=function(dt){if(CAR&&CAR.teams)for(const T of CAR.teams){T.t0=T.t0||T.t;if(T.t-dt<=T.t0/2)tciRoll(T,Math.random())}return u0.apply(this,arguments)}}
function tciAnswer(T,a){if(!CAR||!T||!T.tci||!(CAR.teams||[]).includes(T))return false;const kind=T.tci;delete T.tci;const ms=T.crew.map(crewById).filter(Boolean);
  if(kind==='trouble'&&a==='pull'){CAR.teams=CAR.teams.filter(x=>x!==T);const pay=Math.round(T.reward*.4);money(pay);for(const m of ms){m.away=0;m.fat=clamp((m.fat||0)+10,0,100)}radio('m:'+mercName(ms[0]||{n1:'',n2:''}),'tci.home',{cr:nf(pay)});return'home'}
  if(a==='push'){T.ch=clamp(T.ch-(kind==='trouble'?.08:.05),.05,.95);T.reward=Math.round(T.reward*(kind==='trouble'?1.1:1.3));return'push'}
  return'stay'}
function tciHTML(){if(!CAR||!CAR.teams)return'';const L=CAR.teams.filter(T=>T.tci);if(!L.length)return'';
  return'<div class="stat">'+L.map(T=>th('tci.ask_'+T.tci,{job:tTitle(T)})+' '+B(th(T.tci==='trouble'?'tci.pull':'tci.stick'),()=>{tciAnswer(T,'pull');renderUI()},{k:'tcip'+T.id})+' '+B(th('tci.push'),()=>{tciAnswer(T,'push');renderUI()},{k:'tcis'+T.id})).join('<br>')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>tciHTML()+cr()}
