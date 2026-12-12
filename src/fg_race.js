// ---------------------------------------------------------------- races: a town's run through the hills, against the clock, for prize money
function makeRace(s){const gates=[];let p={x:s.x,z:s.z},d=0;for(let i=0;i<6;i++){const q=landSpot(p.x,p.z,rnd(600,1100));if(!q)break;d+=Math.hypot(q.x-p.x,q.z-p.z);gates.push({x:q.x,z:q.z,y:terrH(q.x,q.z)+rnd(40,80)});p=q}
  if(gates.length<4)return null;const par=Math.round(d/55);return{town:s.id,gates,par,fee:150+CAR.pilot.lvl*30,day:CAR.day}}
function raceBoard(s){CAR.races=CAR.races||{};let r=CAR.races[s.id];if(!r||r.day!==CAR.day){r=makeRace(s);CAR.races[s.id]=r}return r}
const raceTimes=r=>({gold:Math.round(r.par*.85),silver:r.par,bronze:Math.round(r.par*1.2)});
function startRace(s){const r=raceBoard(s),h=HL;if(!r||!h||!h.alive||G.race)return'none';if(h.kind!=='heli')return'kind';if(G.mission)return'job';if(!canPay(r.fee))return'cr';
  money(-r.fee);G.race={town:s.id,gates:r.gates.map(g=>Object.assign({},g)),i:0,t:0,par:r.par,fee:r.fee};raceMark();radio('fac:'+(s.own&&FAC[s.own]?s.own:'relief'),'race.go',{place:siteName(s.id)});return''}
function raceMark(){G.marks=(G.marks||[]).filter(m=>!m.race);const R=G.race;if(!R)return;const g=R.gates[R.i];if(g)G.marks.push({x:g.x,z:g.z,k:R.i===R.gates.length-1?'mark.finish':'mark.gate',race:1})}
function updRace(dt){const R=G.race,h=HL;if(!R)return;if(!h||!h.alive){G.race=null;raceMark();logE('log.race_crash');return}
  R.t+=dt;const T=raceTimes(R);if(R.t>T.bronze*2){G.race=null;raceMark();radio('ops','race.slow');logE('log.race_dnf');return}
  const g=R.gates[R.i];if(Math.hypot(g.x-h.x,g.z-h.z)<50&&Math.abs(h.y-g.y)<40){R.i++;SFX.ok&&SFX.ok();if(R.i>=R.gates.length){raceEnd(R);return}raceMark()}
  if(!G.prompt||/^ui\.race/.test(G.prompt.k||''))G.prompt={k:'ui.race.t',v:{s:nf(R.t),n:R.i+1,of:R.gates.length,m:nf(Math.hypot(g.x-h.x,g.z-h.z)),up:nf(g.y-h.y)},age:2.5}}
function raceEnd(R){G.race=null;raceMark();const T=raceTimes(R),t1=Math.round(R.t);const medal=t1<=T.gold?'gold':t1<=T.silver?'silver':t1<=T.bronze?'bronze':null;
  CAR.raceBest=CAR.raceBest||{};const best=CAR.raceBest[R.town];if(!best||t1<best)CAR.raceBest[R.town]=t1;
  if(medal){const prize=Math.round(R.fee*{gold:6,silver:3,bronze:1.5}[medal]*(typeof callK==='function'?callK('racer'):1)/10)*10;money(prize);CAR.st.races=(CAR.st.races||0)+1;deed('dare',medal==='gold'?2:1);
    logE('log.race_'+medal,{place:siteName(R.town),s:nf(t1),cr:nf(prize)});radio('ops','race.medal.'+medal,{s:nf(t1)})}
  else{logE('log.race_none',{place:siteName(R.town),s:nf(t1)});radio('ops','race.none',{s:nf(t1)})}saveCareer()}
function raceHTML(s){const r=raceBoard(s);if(!r||!HL||HL.kind!=='heli')return'';const T=raceTimes(r),best=CAR.raceBest&&CAR.raceBest[s.id];
  return`<h3>${th('race.title',{place:siteName(s.id)})}</h3><p class="small dim">${th('race.note',{count:r.gates.length})}</p><div class="tags">${chip(th('race.gold',{s:nf(T.gold)}),'#ffd35a')}${chip(th('race.silver',{s:nf(T.silver)}),'#d9ddd2')}${chip(th('race.bronze',{s:nf(T.bronze)}),'#d79b6a')}${best?chip(th('race.best',{s:nf(best)}),'#9effb0'):''}</div>`+
    B(th('race.enter',{cr:nf(r.fee)}),()=>{const x=startRace(s);if(x===''){closeAll()}else toast(t(x==='cr'?'ui.need_cr':x==='job'?'race.busy':'race.cant',{cr:nf(r.fee)}),'bad')},{cls:'primary',k:'race',off:!!G.race||!!G.mission||!canPay(r.fee)})}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+raceHTML(SITE[G.market.site])}}
CALLS.racer={st:'races',at:[1,4,10,25]};CALL_ORDER.push('racer');
