// Round 754: freedom of the town. A thriving town that knows you well and is held by a faction that likes you may offer you the freedom of the town: a small ceremony, a fee for the town's coffers, and your outfit's name painted on the wall of the market hall. After that its market gives you a better price, and your crew get a warm welcome every time you land there. If the town changes hands, the new owners paint over the name.
const TFZ_PROS=60,TFZ_REP=40,TFZ_TIER=2,TFZ_COST=1500,TFZ_K=.97,TFZ_JOY=3,TFZ_GAP=7;
function tfzHas(sid){return!!(CAR&&CAR.tfz&&CAR.tfz[sid])}
function tfzWhy(sid){const s=SITE[sid];if(!CAR||!s||s.type!=='town'||!s.own||!FAC[s.own])return'no';if(tfzHas(sid))return'have';
  if(tprOf(sid)<TFZ_PROS)return'pros';if(!(CAR.fac[s.own]&&CAR.fac[s.own].rep>=TFZ_REP))return'rep';if(tmrTier(sid)<TFZ_TIER)return'tier';return'ok'}
function tfzBuy(sid){if(tfzWhy(sid)!=='ok'||!canPay(TFZ_COST))return false;money(-TFZ_COST);CAR.tfz=CAR.tfz||{};CAR.tfz[sid]={day:CAR.day||0};tprAdd(sid,2);
  radio('ops','tfz.given',{place:siteName(sid)});return true}
function tfzLose(sid){if(!tfzHas(sid))return false;delete CAR.tfz[sid];radio('ops','tfz.lost',{place:siteName(sid)});return true}
function tfzVisit(sid){if(!tfzHas(sid))return 0;const r=CAR.tfz[sid],d=CAR.day||0;if(r.v!==undefined&&d-r.v<TFZ_GAP)return 0;r.v=d;let n=0;
  for(const m of CAR.crew||[]){if(m.st==='dead'||m.away)continue;m.mood=clamp(m.mood+TFZ_JOY,0,100);n++}if(n)radio('ops','tfz.welcome',{place:siteName(sid)});return n}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);return s&&s.id&&tfzHas(s.id)?k*TFZ_K:k}}
{const so0=setOwner;setOwner=function(s,f){const id=s&&s.id||s,was=SITE[id]&&SITE[id].own;const r=so0.apply(this,arguments);if(was!==f)tfzLose(id);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||!CAR.tfz||state!=='play'||!HL||!HL.alive)return;if((G.tfzT=(G.tfzT||0)-dt)>0)return;G.tfzT=1;if(!landedOK(HL))return;
  for(const sid in CAR.tfz){const s=SITE[sid];if(s&&Math.hypot(s.x-HL.x,s.z-HL.z)<320){tfzVisit(sid);break}}}}
function tfzHTML(sid){if(!CAR||!sid||!SITE[sid]||SITE[sid].type!=='town')return'';const w=tfzWhy(sid);if(w==='no')return'';
  let h='<h3>'+th('tfz.title')+'</h3><div class="item">';if(w==='have')return h+'<p class="small">'+th('tfz.have')+'</p></div>';
  h+='<p class="small">'+th('tfz.line',{pros:TFZ_PROS,rep:TFZ_REP})+'</p>';
  if(w!=='ok')return h+'<p class="small">'+th('tfz.need_'+w)+'</p></div>';
  return h+B(th('tfz.buy',{cr:nf(TFZ_COST)}),()=>{tfzBuy(sid);renderUI()},{k:'tfzb',off:!canPay(TFZ_COST)})+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tfzHTML(G&&G.market?G.market.site:null)}
