// Round 731: the crackdown. When a town riots, the faction that holds it may ask you to put the riot down by force instead of feeding it. They pay well and remember it. But the Relief will hear of it, the town is left poorer, your crew won't all sit easy with it, and the town's traders will charge you more for a month.
const TCD_PAY=350,TCD_HATE=30,TCD_HATEK=1.1;
function tcdOf(){return CAR&&CAR.tcd||null}
function tcdHate(sid){const H=CAR&&CAR.tcdHate;return H&&H[sid]>(CAR.day||0)?H[sid]-(CAR.day||0):0}
function tcdAsk(sid){const s=SITE[sid];if(!CAR||!s||!s.own||!FAC[s.own]||s.own==='relief'||!turRiot(sid))return null;
  const A={s:sid,f:s.own};CAR.tcd=A;radio('ops','tcd.ask',{place:siteName(sid),faction:facName(s.own),cr:TCD_PAY});return A}
function tcdLive(){const A=tcdOf();if(!A)return null;const s=SITE[A.s];if(!s||s.own!==A.f||!turRiot(A.s)){CAR.tcd=null;return null}return A}
function tcdDo(){const A=tcdLive();if(!A)return false;const d=CAR.day||0;CAR.tcd=null;const U=CAR.tur;if(U){delete U.r[A.s];U.u[A.s]=0}
  money(TCD_PAY);addRep(A.f,3);if(CAR.fac&&CAR.fac.relief)CAR.fac.relief.rep=clamp(CAR.fac.relief.rep-5,-100,100);tprAdd(A.s,-5);
  for(const m of CAR.crew)m.mood=clamp(m.mood-(m.quirk==='pious'?6:m.quirk==='hothead'?0:2),0,100);
  CAR.tcdHate=CAR.tcdHate||{};CAR.tcdHate[A.s]=d+TCD_HATE;radio('ops','tcd.done',{place:siteName(A.s)});return true}
function tcdNo(){if(!tcdOf())return false;CAR.tcd=null;return true}
{const ts0=turStart;turStart=function(sid){const r=ts0.apply(this,arguments);if(r&&!tcdLive())tcdAsk(sid);return r}}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);return s&&s.id&&tcdHate(s.id)?k*TCD_HATEK:k}}
function tcdHTML(){const A=tcdLive();if(!A)return'';return'<h3>'+th('tcd.title')+'</h3><div class="item"><p>'+th('tcd.line',{place:siteName(A.s),faction:facName(A.f),cr:TCD_PAY})+'</p>'+
  B(th('tcd.do'),()=>{tcdDo();renderUI()},{k:'tcdy'})+B(th('tcd.no'),()=>{tcdNo();renderUI()},{k:'tcdn'})+'</div>'}
{const fx0=TAB.factions;TAB.factions=()=>tcdHTML()+fx0()}
function tcdMk(sid){const t=sid?tcdHate(sid):0;return t?'<h3>'+th('tcd.title')+'</h3><div class="item"><p>'+th('tcd.hate',{days:t})+'</p></div>':''}
{const mk0=TAB.market;TAB.market=()=>mk0()+tcdMk(G&&G.market?G.market.site:null)}
