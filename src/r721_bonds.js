// Round 721: war bonds. Now and then a faction raises money for its war by selling bonds: 500 cr now, paid back with 30% on top in twenty days. The catch is that the payout depends on how the war goes. If the faction has lost towns by the time the bond is due, it pays back only its share; if it holds no towns at all, the bond is worth nothing. Buying shows you back them, and they notice. Betting on a side has never been safer, or less safe.
const TBD_CH=.05,TBD_OPEN=5,TBD_COST=500,TBD_RATE=.3,TBD_TERM=20,TBD_MAX=3;
function tbdOf(){if(!CAR)return null;return CAR.tbd||(CAR.tbd={offer:null,held:[]})}
function tbdTowns(f){return towns().filter(s=>s.own===f).length}
function tbdOffer(f,r){const B2=tbdOf();if(!B2||B2.offer)return null;if((r===undefined?Math.random():r)>=TBD_CH)return null;
  const F=FACS.filter(g=>FAC[g]&&tbdTowns(g)>0&&standing(g)!=='hostile');if(f&&!F.includes(f))return null;f=f||pick(F);if(!f)return null;
  B2.offer={f,made:CAR.day||0};radio('ldr:'+f,'tbd.offer',{fac:facName(f),cr:TBD_COST,pct:Math.round(TBD_RATE*100),days:TBD_TERM});return B2.offer}
function tbdHeld(f){const B2=tbdOf();return B2?B2.held.filter(x=>x.f===f).length:0}
function tbdBuy(){const B2=tbdOf();const O=B2&&B2.offer;if(!O||tbdHeld(O.f)>=TBD_MAX||!canPay(TBD_COST))return false;money(-TBD_COST);
  const b={f:O.f,cost:TBD_COST,due:(CAR.day||0)+TBD_TERM,t0:Math.max(1,tbdTowns(O.f))};B2.held.push(b);addRep(O.f,1);return b}
function tbdPay(b){const now=tbdTowns(b.f);const k=Math.min(1,now/b.t0);return now<=0?0:Math.round(b.cost*(1+TBD_RATE)*k)}
function tbdDay(r){const B2=tbdOf();if(!B2)return 0;const d=CAR.day||0;let n=0;if(B2.offer&&d-B2.offer.made>=TBD_OPEN)B2.offer=null;
  for(const b of B2.held.slice()){if(b.due>d)continue;B2.held=B2.held.filter(x=>x!==b);n++;const p=tbdPay(b);if(p>0)money(p);
    radio('ldr:'+b.f,p>=Math.round(b.cost*(1+TBD_RATE))?'tbd.paid':p>0?'tbd.part':'tbd.void',{fac:facName(b.f),cr:nf(p)})}
  if(!B2.offer)tbdOffer(undefined,r);return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tbdD===CAR.day)return;if(CAR.tbdD!==undefined)tbdDay();CAR.tbdD=CAR.day}}
function tbdHTML(){const B2=tbdOf();if(!B2||(!B2.offer&&!B2.held.length))return'';const d=CAR.day||0;let h='<h3>'+th('tbd.title')+'</h3>';
  if(B2.offer){const O=B2.offer;h+='<div class="item"><p>'+th('tbd.sale',{fac:facName(O.f),cr:TBD_COST,pct:Math.round(TBD_RATE*100),days:TBD_TERM,left:Math.max(0,O.made+TBD_OPEN-d),towns:tbdTowns(O.f)})+'</p><div class="row">'+
    B(th('tbd.buy',{cr:TBD_COST}),()=>{tbdBuy();renderUI()},{k:'tbdb',off:tbdHeld(O.f)>=TBD_MAX||!canPay(TBD_COST)})+'</div></div>'}
  for(const b of B2.held)h+='<div class="item"><p>'+th('tbd.held',{fac:facName(b.f),days:Math.max(0,b.due-d),cr:nf(tbdPay(b)),towns:tbdTowns(b.f),was:b.t0})+'</p></div>';return h}
{const fx0=TAB.factions;TAB.factions=()=>tbdHTML()+fx0()}
