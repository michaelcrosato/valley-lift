// Round 737: a rival trading house. Harrow & Penn work the same markets you do. Every day they pick a good, buy it where it's cheapest and sell it where it pays best, which narrows the gap you were hoping to profit from. The market page says when they've been through a town. Pay them to keep out of a town and they'll leave it to you for two weeks.
const THP_SELL=.15,THP_BUY=.1,THP_OFF=400,THP_LEN=15,THP_SEEN=2;
function thpOf(){if(!CAR)return null;CAR.thp=CAR.thp||{off:{},last:null};return CAR.thp}
function thpOffLeft(sid){const H=CAR&&CAR.thp;return H&&H.off[sid]>(CAR.day||0)?H.off[sid]-(CAR.day||0):0}
function thpTowns(g){return towns().filter(s=>s.own&&FAC[s.own]&&tradeOK(s,g)&&!thpOffLeft(s.id))}
function thpDay(g){const H=thpOf();if(!H)return null;g=g||pick(Object.keys(GOODS).filter(k=>!GOODS[k].ill));const T=thpTowns(g);if(T.length<2)return null;
  const r=s=>midPrice(s,g)/GOODS[g].p;let hi=T[0],lo=T[0];for(const s of T){if(r(s)>r(hi))hi=s;if(r(s)<r(lo))lo=s}if(hi===lo)return null;
  const m=trMap(hi);m[g]=clamp(glut(hi,g)+THP_SELL,-.6,.6);const n=trMap(lo);n[g]=clamp(glut(lo,g)-THP_BUY,-.6,.6);H.last={g,sell:hi.id,buy:lo.id,day:CAR.day||0};return H.last}
function thpPay(sid){const H=thpOf(),s=SITE[sid];if(!H||!s||s.type!=='town'||thpOffLeft(sid)||!canPay(THP_OFF))return false;money(-THP_OFF);H.off[sid]=(CAR.day||0)+THP_LEN;radio('ops','thp.paid',{place:siteName(sid)});return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.thpD===CAR.day)return;if(CAR.thpD!==undefined)thpDay();CAR.thpD=CAR.day}}
function thpHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town')return'';const H=CAR.thp,L=H&&H.last,d=CAR.day||0,off=thpOffLeft(sid);let h='<h3>'+th('thp.title')+'</h3><div class="item">';
  if(off)return h+'<p class="small">'+th('thp.away',{days:off})+'</p></div>';
  if(L&&d-L.day<THP_SEEN&&(L.sell===sid||L.buy===sid))h+='<p>'+th(L.sell===sid?'thp.sold':'thp.bought',{good:goodName(L.g)})+'</p>';
  else h+='<p class="small">'+th('thp.line')+'</p>';
  return h+B(th('thp.pay',{cr:THP_OFF,days:THP_LEN}),()=>{thpPay(sid);renderUI()},{k:'thpp',off:!canPay(THP_OFF)})+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+thpHTML(G&&G.market?G.market.site:null)}
