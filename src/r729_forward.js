// Round 729: harvest contracts. Now and then a grower or a timber camp offers to sell you next week's output at a discount, paid up front. Sign, and the goods turn up in your base stores when the time comes. The catch is what can happen in between: if the town changes hands, or famine or drought hits it before delivery, only half the goods arrive.
const TFW_CH=.05,TFW_OPEN=4,TFW_DUE=10,TFW_K=.7,TFW_MAX=2,TFW_G=['food','timber','ore'];
function tfwOf(){if(!CAR)return null;CAR.tfw=CAR.tfw||{offer:null,on:[]};return CAR.tfw}
function tfwOffer(sid,g,n,r){const W=tfwOf();if(!W||W.offer)return null;if((r===undefined?Math.random():r)>=TFW_CH)return null;
  const T=towns().filter(s=>s.own&&FAC[s.own]);const s=sid?SITE[sid]:pick(T);if(!s||!T.includes(s))return null;g=g||pick(TFW_G);n=n||10+Math.floor(Math.random()*11);
  const cost=Math.round(n*midPrice(s,g)*TFW_K);const O={s:s.id,g,n,cost,own:s.own,day0:CAR.day||0};W.offer=O;radio('ops','tfw.offer',{place:siteName(s.id),good:goodName(g),count:n});return O}
function tfwSign(){const W=tfwOf();const O=W&&W.offer;if(!O)return'none';if(W.on.length>=TFW_MAX)return'full';if(!canPay(O.cost))return'poor';
  money(-O.cost);W.offer=null;W.on.push({s:O.s,g:O.g,n:O.n,own:SITE[O.s]?SITE[O.s].own:O.own,due:(CAR.day||0)+TFW_DUE});return''}
function tfwHit(C){const s=SITE[C.s];if(!s||s.own!==C.own)return true;if(typeof tdrHit==='function'&&tdrHit(C.s))return true;const F=CAR.tfm;return !!(F&&F.s===C.s)}
function tfwDue(C){const half=tfwHit(C);const n=half?Math.floor(C.n/2):C.n;storeAdd(C.g,n);radio('ops',half?'tfw.half':'tfw.full',{place:siteName(C.s),good:goodName(C.g),count:n});return n}
function tfwDay(r){const W=tfwOf();if(!W)return 0;const d=CAR.day||0;let n=0;if(W.offer&&d-W.offer.day0>=TFW_OPEN)W.offer=null;
  for(const C of W.on.slice())if(d>=C.due){tfwDue(C);W.on.splice(W.on.indexOf(C),1);n++}if(!W.offer)tfwOffer(undefined,undefined,undefined,r);return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tfwD===CAR.day)return;if(CAR.tfwD!==undefined)tfwDay();CAR.tfwD=CAR.day}}
function tfwHTML(){const W=CAR&&CAR.tfw;if(!W||(!W.offer&&!W.on.length))return'';const d=CAR.day||0;let h='<h3>'+th('tfw.title')+'</h3>';const O=W.offer;
  if(O)h+='<div class="item"><p>'+th('tfw.line',{place:siteName(O.s),good:goodName(O.g),count:O.n,cr:nf(O.cost),days:TFW_DUE})+'</p>'+
    B(th('tfw.sign',{cr:nf(O.cost)}),()=>{tfwSign();renderUI()},{k:'tfws',off:!canPay(O.cost)||W.on.length>=TFW_MAX})+'</div>';
  for(const C of W.on)h+='<div class="item"><p class="small">'+th('tfw.on',{place:siteName(C.s),good:goodName(C.g),count:C.n,days:Math.max(0,C.due-d)})+'</p></div>';return h}
{const mk0=TAB.market;TAB.market=()=>mk0()+tfwHTML()}
