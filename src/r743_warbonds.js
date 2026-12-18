// Round 743: war bonds. A faction that is losing ground sells bonds to fund the fight. Buy one and the money goes to their war chest straight away, which they remember kindly, and their enemies less so. In a month they pay you back with a fifth on top, as long as they still hold their towns. If they've lost towns by then, you get back only a share, and if they've lost everything, nothing at all.
const TWB_COST=500,TWB_LEN=30,TWB_GAIN=.2,TWB_MAX=3,TWB_WEAK=50,TWB_STR=2;
function twbList(){if(!CAR)return[];CAR.twb=CAR.twb||[];return CAR.twb}
function twbTowns(f){return SITES.filter(s=>s.type==='town'&&s.own===f).length}
function twbHas(f){return twbList().some(b=>b.f===f)}
function twbOffer(f){const F=CAR&&CAR.fac&&CAR.fac[f];return!!(F&&FAC[f]&&F.str<TWB_WEAK&&twbTowns(f)>0&&!twbHas(f)&&twbList().length<TWB_MAX)}
function twbBuy(f){if(!twbOffer(f)||!canPay(TWB_COST))return null;money(-TWB_COST);const b={f,day:CAR.day||0,towns:twbTowns(f)};twbList().push(b);
  const F=CAR.fac[f];F.str=clamp(F.str+TWB_STR,5,95);F.rep=clamp(F.rep+2,-100,100);for(const g of FACS)if(g!==f&&CAR.fac[g]&&rel(g,f)<=-.4)CAR.fac[g].rep=clamp(CAR.fac[g].rep-1,-100,100);
  radio('ops','twb.buy',{fac:facName(f),cr:TWB_COST});return b}
function twbValue(b){const now=twbTowns(b.f);if(!now)return 0;if(now>=b.towns)return Math.round(TWB_COST*(1+TWB_GAIN));return Math.round(TWB_COST*now/b.towns)}
function twbDay(){const L=twbList(),d=CAR.day||0,keep=[];let paid=0;for(const b of L){if(d-b.day<TWB_LEN){keep.push(b);continue}const v=twbValue(b);if(v>0)money(v);paid+=v;
  radio('ops',v>=TWB_COST*(1+TWB_GAIN)?'twb.paid':v>0?'twb.part':'twb.lost',{fac:facName(b.f),cr:v})}CAR.twb=keep;return paid}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.twbD===CAR.day)return;if(CAR.twbD!==undefined)twbDay();CAR.twbD=CAR.day}}
function twbHTML(){if(!CAR||!CAR.fac)return'';const L=twbList(),d=CAR.day||0,offers=FACS.filter(f=>twbOffer(f));if(!L.length&&!offers.length)return'';
  let h='<h3>'+th('twb.title')+'</h3><div class="item"><p class="small">'+th('twb.line',{cr:TWB_COST,days:TWB_LEN})+'</p>';
  for(const b of L)h+='<p class="small">'+th('twb.row',{fac:facName(b.f),days:Math.max(0,TWB_LEN-(d-b.day)),cr:twbValue(b)})+'</p>';
  let i=0;for(const f of offers)h+=B(th('twb.buy_btn',{fac:facName(f),cr:TWB_COST}),()=>{twbBuy(f);renderUI()},{k:'twb'+(i++),off:!canPay(TWB_COST)});
  return h+'</div>'}
{const fa0=TAB.factions;TAB.factions=()=>fa0()+twbHTML()}
