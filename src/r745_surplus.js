// Round 745: army surplus. A faction that is winning has more of some things than it needs. If it thinks well of you, its quartermaster will sell you a lot of whatever it has most of, at a good deal less than market price, delivered to your base stores. One lot per faction every fifteen days.
const TQM_STR=65,TQM_REP=20,TQM_N=12,TQM_K=.6,TQM_GAP=15;
function tqmGood(f){const legal=GOOD_ORDER.filter(g=>!GOODS[g].ill&&needOf(f,g)>0);if(!legal.length)return null;return legal.slice().sort((a,b)=>needOf(f,a)-needOf(f,b)||GOODS[b].p-GOODS[a].p)[0]}
function tqmLeft(f){const L=CAR&&CAR.tqm&&CAR.tqm[f];return L!==undefined&&(CAR.day||0)-L<TQM_GAP?TQM_GAP-((CAR.day||0)-L):0}
function tqmOffer(f){const F=CAR&&CAR.fac&&CAR.fac[f];if(!F||!FAC[f]||F.str<TQM_STR||rep(f)<TQM_REP)return null;const g=tqmGood(f);if(!g)return null;return{f,g,n:TQM_N,cost:Math.round(GOODS[g].p*TQM_K*TQM_N/10)*10}}
function tqmBuy(f){const o=tqmOffer(f);if(!o||tqmLeft(f)||!canPay(o.cost))return null;money(-o.cost);storeAdd(o.g,o.n);CAR.tqm=CAR.tqm||{};CAR.tqm[f]=CAR.day||0;radio('ops','tqm.buy',{fac:facName(f),n:o.n,good:goodName(o.g)});return o}
function tqmHTML(){if(!CAR||!CAR.fac)return'';const O=FACS.map(tqmOffer).filter(Boolean);if(!O.length)return'';let h='<h3>'+th('tqm.title')+'</h3><div class="item"><p class="small">'+th('tqm.line')+'</p>';
  O.forEach((o,i)=>{const left=tqmLeft(o.f);if(left)h+='<p class="small">'+th('tqm.wait',{fac:facName(o.f),days:left})+'</p>';else h+=B(th('tqm.buy_btn',{fac:facName(o.f),n:o.n,good:goodName(o.g),cr:o.cost}),()=>{tqmBuy(o.f);renderUI()},{k:'tqm'+i,off:!canPay(o.cost)})});
  return h+'</div>'}
{const fa0=TAB.factions;TAB.factions=()=>fa0()+tqmHTML()}
