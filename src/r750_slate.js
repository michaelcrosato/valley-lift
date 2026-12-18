// Round 750: the slate. Traders who know you will let you take goods now and pay later. In a town where you are a known face, the trader keeps a slate for you: take up to five crates at a time without paying, up to a limit that grows the better they know you. Settle the slate within ten days of first using it. Leave it unpaid past that and the town's trust in you drops, the faction that holds it hears about it, and the trader won't open a slate for you again for a month.
const TSL_LIM=[0,600,1500,3000],TSL_N=5,TSL_DUE=10,TSL_BAN=30,TSL_CUT=.7,TSL_REP=-3;
function tslOf(sid){return CAR&&CAR.tsl&&CAR.tsl[sid]||null}
function tslOwed(sid){const r=tslOf(sid);return r?r.owe:0}
function tslBanned(sid){const b=CAR&&CAR.tslBan&&CAR.tslBan[sid];return b!==undefined&&(CAR.day||0)<b}
function tslLimit(sid){const s=SITE[sid];if(!CAR||!s||s.type!=='town'||!s.own||!FAC[s.own]||tslBanned(sid))return 0;return TSL_LIM[Math.min(3,tmrTier(sid))]||0}
function tslQuote(sid,g){const s=SITE[sid];if(!s||!GOODS[g]||GOODS[g].ill||!tradeOK(s,g))return null;const n=Math.min(TSL_N,stock(s)[g]||0,holdCap()-holdN());if(n<1)return null;return{n,cost:n*buyPrice(s,g)}}
function tslCan(sid,g){const r=tslOf(sid),q=tslQuote(sid,g);return!!(q&&!(r&&r.late)&&tslOwed(sid)+q.cost<=tslLimit(sid))}
function tslBuy(sid,g){if(!tslCan(sid,g))return null;const s=SITE[sid],q=tslQuote(sid,g);stock(s)[g]-=q.n;addHold(g,q.n);trMap(s)[g]=clamp(glut(s,g)-.03*q.n,-.6,.6);
  CAR.tsl=CAR.tsl||{};const r=CAR.tsl[sid]||(CAR.tsl[sid]={owe:0,due:(CAR.day||0)+TSL_DUE});r.owe+=q.cost;
  toast(t('ui.bought_goods',{count:q.n,good:goodName(g),cr:nf(q.cost)}),'');saveCareer();return q}
function tslPay(sid){const r=tslOf(sid);if(!r||!canPay(r.owe))return false;money(-r.owe);delete CAR.tsl[sid];radio('ops','tsl.paid',{place:siteName(sid)});return true}
function tslDay(){if(!CAR||!CAR.tsl)return 0;const d=CAR.day||0;let n=0;for(const sid in CAR.tsl){const r=CAR.tsl[sid];if(r.late||d<=r.due)continue;r.late=1;n++;
  CAR.tmr=CAR.tmr||{};if(CAR.tmr[sid])CAR.tmr[sid]=Math.floor(CAR.tmr[sid]*TSL_CUT);const s=SITE[sid];if(s&&s.own&&FAC[s.own])addRep(s.own,TSL_REP);
  CAR.tslBan=CAR.tslBan||{};CAR.tslBan[sid]=d+TSL_BAN;radio('ops','tsl.late',{place:siteName(sid),cr:nf(r.owe)})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tslD===CAR.day)return;if(CAR.tslD!==undefined)tslDay();CAR.tslD=CAR.day}}
function tslHTML(sid){if(!CAR||!sid||!SITE[sid]||SITE[sid].type!=='town')return'';const lim=tslLimit(sid),r=tslOf(sid);if(!lim&&!r)return'';
  let h='<h3>'+th('tsl.title')+'</h3><div class="item"><p class="small">'+th('tsl.line')+'</p>';
  if(r){h+='<p>'+th(r.late?'tsl.owe_late':'tsl.owe',{cr:nf(r.owe),days:Math.max(0,r.due-(CAR.day||0))})+'</p>';h+=B(th('tsl.pay',{cr:nf(r.owe)}),()=>{tslPay(sid);renderUI()},{k:'tslp',off:!canPay(r.owe)})}
  if(lim&&!(r&&r.late)){h+='<p class="small">'+th('tsl.limit',{cr:nf(lim),left:nf(Math.max(0,lim-tslOwed(sid)))})+'</p>';
    for(const g of GOOD_ORDER){const q=tslQuote(sid,g);if(!q)continue;h+=B(th('tsl.take',{n:q.n,good:goodName(g),cr:nf(q.cost)}),()=>{tslBuy(sid,g);renderUI()},{k:'tsl_'+g,off:!tslCan(sid,g)})}}
  return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tslHTML(G&&G.market?G.market.site:null)}
