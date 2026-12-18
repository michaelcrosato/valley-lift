// Round 735: notices. Pay to put up notices in a town, telling people your outfit is for hire. For two weeks the faction that holds the town sends more of its work your way, and pays a little better for it. Its enemies see the notices too, and like you a little less.
const TAD_COST=150,TAD_LEN=15,TAD_MAX=3,TAD_K=1.1,TAD_PULL=.3;
function tadOf(){if(!CAR)return null;CAR.tad=CAR.tad||{};return CAR.tad}
function tadLeft(sid){const A=CAR&&CAR.tad;return A&&A[sid]>(CAR.day||0)?A[sid]-(CAR.day||0):0}
function tadLive(){const A=CAR&&CAR.tad;if(!A)return[];return Object.keys(A).filter(k=>tadLeft(k)&&SITE[k])}
function tadOn(f){return tadLive().some(k=>SITE[k].own===f)}
function tadPost(sid){const s=SITE[sid],A=tadOf();if(!A||!s||s.type!=='town'||!s.own||!FAC[s.own]||tadLeft(sid))return'no';if(tadLive().length>=TAD_MAX)return'full';if(!canPay(TAD_COST))return'poor';
  money(-TAD_COST);A[sid]=(CAR.day||0)+TAD_LEN;for(const f of FACS)if(f!==s.own&&FAC[f]&&CAR.fac&&CAR.fac[f]&&rel(f,s.own)<=-.4)CAR.fac[f].rep=clamp(CAR.fac[f].rep-1,-100,100);
  radio('ops','tad.post',{place:siteName(sid),fac:facName(s.own)});return''}
function tadPick(type,r){const L=[...new Set(tadLive().map(k=>SITE[k].own))].filter(f=>FJOBS[f]&&FJOBS[f].includes(type)&&rep(f)>-40);if(!L.length)return null;return(r===undefined?Math.random():r)<TAD_PULL?pick(L):null}
{const mo0=makeOffer;makeOffer=function(type,opt){opt=opt||{};if(!opt.client){const c=tadPick(type);if(c)opt=Object.assign({},opt,{client:c})}const o=mo0.call(this,type,opt);
  if(o&&o.client&&tadOn(o.client)&&o.reward)o.reward=Math.round(o.reward*TAD_K/50)*50;return o}}
function tadHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town'||!s.own||!FAC[s.own])return'';const t=tadLeft(sid);let h='<h3>'+th('tad.title')+'</h3><div class="item">';
  if(t)return h+'<p class="small">'+th('tad.up',{fac:facName(s.own),days:t})+'</p></div>';
  h+='<p class="small">'+th('tad.line',{fac:facName(s.own),days:TAD_LEN})+'</p>';
  return h+B(th('tad.buy',{cr:TAD_COST}),()=>{tadPost(sid);renderUI()},{k:'tadp',off:!canPay(TAD_COST)||tadLive().length>=TAD_MAX})+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tadHTML(G&&G.market?G.market.site:null)}
