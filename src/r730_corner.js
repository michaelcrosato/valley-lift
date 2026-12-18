// Round 730: cornering the market. Goods you hold anywhere count: your base stores, your hold and your warehouses. Hold enough of one good and the whole valley feels the shortage, so its price rises everywhere, which you can then sell into. Buying more to get there costs more as the price climbs. Sit on a pile of food or meds while people go short, and the Relief will think less of you every day you keep it.
const TCN_MIN=60,TCN_STEP=200,TCN_CAP=.3,TCN_NEED=['food','meds'];
function tcnHeld(g){if(!CAR)return 0;let n=(CAR.store&&CAR.store[g]||0)+((holdOf()||{})[g]||0);const W=CAR.twh;if(W)for(const k of Object.keys(W))n+=W[k][g]||0;return n}
function tcnK(g){const n=tcnHeld(g);return n>=TCN_MIN?1+Math.min(TCN_CAP,(n-TCN_MIN)/TCN_STEP):1}
function tcnDay(){if(!CAR)return 0;CAR.tcnOn=CAR.tcnOn||{};let hit=0;
  for(const g of Object.keys(GOODS)){const on=tcnHeld(g)>=TCN_MIN;if(on&&!CAR.tcnOn[g])radio('ops','tcn.word',{good:goodName(g)});if(on)CAR.tcnOn[g]=1;else delete CAR.tcnOn[g];
    if(on&&TCN_NEED.includes(g)&&CAR.fac&&CAR.fac.relief){CAR.fac.relief.rep=clamp(CAR.fac.relief.rep-1,-100,100);hit++}}return hit}
{const mp0=midPrice;midPrice=function(s,g){const k=mp0.apply(this,arguments);return k*tcnK(g)}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tcnD===CAR.day)return;if(CAR.tcnD!==undefined)tcnDay();CAR.tcnD=CAR.day}}
function tcnHTML(){if(!CAR)return'';const L=Object.keys(GOODS).filter(g=>tcnHeld(g)>=TCN_MIN);if(!L.length)return'';let h='<h3>'+th('tcn.title')+'</h3>';
  for(const g of L)h+='<div class="item"><p>'+th(TCN_NEED.includes(g)?'tcn.need':'tcn.line',{good:goodName(g),count:tcnHeld(g),pct:Math.round((tcnK(g)-1)*100)})+'</p></div>';return h}
{const mk0=TAB.market;TAB.market=()=>mk0()+tcnHTML()}
