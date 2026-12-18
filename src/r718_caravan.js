// Round 718: caravans. At a town, you can hand cargo from your hold to a mule caravan and send it overland to the town that pays best for it, while you get on with flying. The caravan sells there for you, less the drovers' cut, and the money comes to you when it arrives. Roads are not safe: a plain caravan is sometimes robbed, and paying for armed guards makes that rare. Two caravans on the road at once.
const TCV_MAX=2,TCV_N=12,TCV_FEE=60,TCV_GUARD=100,TCV_RISK=.15,TCV_GRISK=.05,TCV_CUT=.85;
function tcvOf(){if(!CAR)return null;return CAR.tcv||(CAR.tcv=[])}
function tcvBest(from,g){let b=null,bp=0;for(const x of towns()){if(x.id===from)continue;const p=sellPrice(x,g);if(p>bp){bp=p;b=x}}return b}
function tcvDays(a,b){return clamp(1+Math.round(Math.hypot(a.x-b.x,a.z-b.z)/6000),1,4)}
function tcvSend(sid,g,guard){const L=tcvOf(),s=SITE[sid];if(!L||!s||L.length>=TCV_MAX||!GOODS[g]||GOODS[g].ill)return false;const have=holdOf()[g]||0;if(have<1)return false;
  const fee=TCV_FEE+(guard?TCV_GUARD:0);if(!canPay(fee))return false;const to=tcvBest(sid,g);if(!to)return false;const n=Math.min(have,TCV_N);
  money(-fee);addHold(g,-n);const C={id:(CAR.tcvN=(CAR.tcvN||0)+1),g,n,from:sid,to:to.id,arrive:(CAR.day||0)+tcvDays(s,to),risk:guard?TCV_GRISK:TCV_RISK};L.push(C);
  radio('ops','tcv.sent',{count:n,good:goodName(g),place:siteName(to.id)});return C}
function tcvDay(r){const L=tcvOf();if(!L)return 0;const d=CAR.day||0;let n=0;
  for(const C of L.slice()){if(C.arrive>d)continue;CAR.tcv=CAR.tcv.filter(x=>x!==C);n++;
    if((r===undefined?Math.random():r)<C.risk){radio('ops','tcv.lost',{count:C.n,good:goodName(C.g),place:siteName(C.to)});continue}
    const cr=Math.round(C.n*sellPrice(SITE[C.to],C.g)*TCV_CUT);money(cr);radio('ops','tcv.sold',{count:C.n,good:goodName(C.g),place:siteName(C.to),cr:nf(cr)})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tcvD===CAR.day)return;if(CAR.tcvD!==undefined)tcvDay();CAR.tcvD=CAR.day}}
function tcvHTML(sid){const L=tcvOf();if(!L)return'';const s=sid&&SITE[sid],d=CAR.day||0;let h='';
  for(const C of L)h+='<div class="item"><p>'+th('tcv.road',{count:C.n,good:goodName(C.g),place:siteName(C.to),days:Math.max(0,C.arrive-d)})+'</p></div>';
  if(s&&s.type==='town'){const H=holdOf();for(const g of Object.keys(H)){if(!GOODS[g]||GOODS[g].ill||!(H[g]>0))continue;const to=tcvBest(sid,g);if(!to)continue;const n=Math.min(H[g],TCV_N),full=L.length>=TCV_MAX;
    h+='<div class="item"><p>'+th('tcv.offer',{count:n,good:goodName(g),place:siteName(to.id),cr:nf(Math.round(n*sellPrice(to,g)*TCV_CUT)),days:tcvDays(s,to)})+'</p><div class="row">'+
      B(th('tcv.send',{cr:TCV_FEE}),()=>{tcvSend(sid,g,false);renderUI()},{k:'tcv'+g,off:full||!canPay(TCV_FEE)})+
      B(th('tcv.guard',{cr:TCV_FEE+TCV_GUARD}),()=>{tcvSend(sid,g,true);renderUI()},{k:'tcvg'+g,off:full||!canPay(TCV_FEE+TCV_GUARD)})+'</div></div>'}}
  return h?'<h3>'+th('tcv.title')+'</h3>'+h:''}
{const mk0=TAB.market;TAB.market=()=>mk0()+tcvHTML(G&&G.market?G.market.site:null)}
