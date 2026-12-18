// Round 711: the price sheet. For a small fee, a clerk in the valley wires you a sheet listing, for each good, the town that sells it cheapest and the town that pays the most for it, with the prices of that day. Prices move every day, so a sheet goes stale; you can buy one when you need it or have one sent every morning for a little less.
const TMK_ONE=80,TMK_DAILY=50;
function tmkRows(){const T=towns().filter(s=>s.own!=='you');const rows=[];for(const g of Object.keys(GOODS)){if(GOODS[g].ill)continue;let b=null,s=null;
    for(const x of T){const q=stock(x)[g]||0;if(q>0){const p=buyPrice(x,g);if(!b||p<b.p)b={id:x.id,p}}const p2=sellPrice(x,g);if(!s||p2>s.p)s={id:x.id,p:p2}}
    rows.push({g,b,s})}return rows}
function tmkBuy(cost){cost=cost===undefined?TMK_ONE:cost;if(!CAR||!canPay(cost))return false;money(-cost);CAR.tmk={d:CAR.day||0,rows:tmkRows()};return CAR.tmk}
function tmkToggle(){if(!CAR)return false;CAR.tmkSub=!CAR.tmkSub;return CAR.tmkSub}
function tmkDay(){if(!CAR||!CAR.tmkSub)return false;if(!tmkBuy(TMK_DAILY)){CAR.tmkSub=false;radio('ops','tmk.lapsed',{});return false}return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tmkD===CAR.day)return;if(CAR.tmkD!==undefined)tmkDay();CAR.tmkD=CAR.day}}
function tmkHTML(){if(!CAR)return'';const S=CAR.tmk;let h='<h3>'+th('tmk.title')+'</h3>';
  if(S){const age=(CAR.day||0)-S.d;h+='<p class="small dim">'+th(age?'tmk.old':'tmk.today',{days:age})+'</p>';
    for(const r of S.rows)h+='<p class="small">'+th('tmk.row',{good:goodName(r.g),cheap:r.b?siteName(r.b.id):'-',buy:r.b?nf(r.b.p):'-',best:r.s?siteName(r.s.id):'-',sell:r.s?nf(r.s.p):'-'})+'</p>'}
  else h+='<p class="small dim">'+th('tmk.none')+'</p>';
  return h+'<div class="row">'+B(th('tmk.buy',{cr:nf(TMK_ONE)}),()=>{tmkBuy();renderUI()},{k:'tmkb',off:!canPay(TMK_ONE)})+
    B(th(CAR.tmkSub?'tmk.unsub':'tmk.sub',{cr:nf(TMK_DAILY)}),()=>{tmkToggle();renderUI()},{k:'tmks'})+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tmkHTML()}
