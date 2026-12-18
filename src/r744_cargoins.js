// Round 744: cargo cover. The airframe broker won't touch what's in the hold, but a cargo underwriter will. Take out ten days of cover, small or large, and if you go down with goods aboard they pay seven tenths of what the legal goods were worth, up to the limit you bought. Arms and spirits are never covered. One claim ends the policy.
const TCG_TIERS=[{cap:3000,cost:120},{cap:8000,cost:280}],TCG_LEN=10,TCG_PAY=.7;
function tcgOf(){return CAR&&CAR.tcg&&CAR.tcg.until>(CAR.day||0)?CAR.tcg:null}
function tcgLeft(){const P=tcgOf();return P?P.until-(CAR.day||0):0}
function tcgValue(H){H=H||holdOf();let v=0;for(const[g,n]of Object.entries(H))if(GOODS[g]&&!GOODS[g].ill&&n>0)v+=GOODS[g].p*n;return v}
function tcgPayout(H){const P=tcgOf();if(!P)return 0;return Math.min(P.cap,Math.round(tcgValue(H)*TCG_PAY))}
function tcgBuy(i){const T=TCG_TIERS[i];if(!CAR||!T||tcgOf()||!canPay(T.cost))return false;money(-T.cost);CAR.tcg={cap:T.cap,until:(CAR.day||0)+TCG_LEN};radio('ops','tcg.buy',{cr:T.cap,days:TCG_LEN});return true}
function tcgClaim(H){const v=tcgPayout(H);if(!v)return 0;money(v);CAR.tcg=null;CAR.tcgN=(CAR.tcgN||0)+1;radio('ops','tcg.paid',{cr:nf(v)});return v}
{const cr=crash;crash=function(h,why){const was=h&&h.alive&&h===HL,H=was&&CAR?Object.assign({},holdOf()):null;const r=cr.apply(this,arguments);if(H&&CAR&&!holdN()&&tcgOf())tcgClaim(H);return r}}
function tcgHTML(sid){if(!CAR||!sid||!SITE[sid])return'';const P=tcgOf();let h='<h3>'+th('tcg.title')+'</h3><div class="item"><p class="small">'+th('tcg.line',{days:TCG_LEN})+'</p>';
  if(P)return h+'<p>'+th('tcg.on',{cr:P.cap,days:tcgLeft()})+'</p><p class="small">'+th('tcg.now',{cr:tcgPayout()})+'</p></div>';
  TCG_TIERS.forEach((T,i)=>{h+=B(th('tcg.buy_btn',{cap:T.cap,cr:T.cost}),()=>{tcgBuy(i);renderUI()},{k:'tcg'+i,off:!canPay(T.cost)})});
  return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tcgHTML(G&&G.market?G.market.site:null)}
