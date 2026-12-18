// Round 720: fake medicine. In poor towns, some of the medicine for sale is fake: chalk in the right boxes. You can't tell by looking. Sell it on, and a couple of days later the buyers find out: the town's owner holds it against you and the town suffers for it. A chemist will test what's in your hold for a fee and throw out the fakes. Cheap medicine from a hungry town is a gamble.
const TCF_POOR=35,TCF_CH=.25,TCF_TEST=40,TCF_LAG=2;
function tcfN(){return CAR&&CAR.tcf||0}
function tcfOnBuy(sid,n,r){if(!CAR||!(n>0)||tprOf(sid)>=TCF_POOR)return 0;if((r===undefined?Math.random():r)>=TCF_CH)return 0;CAR.tcf=tcfN()+n;return n}
function tcfOnSell(sid,n){const f=tcfN();if(!CAR||!(n>0)||!f)return 0;const tot=(holdOf().meds||0)+n;const k=Math.min(f,Math.round(n*f/Math.max(1,tot)));if(k<=0)return 0;
  CAR.tcf=f-k;CAR.tcfP=CAR.tcfP||[];CAR.tcfP.push({s:sid,n:k,day:(CAR.day||0)+TCF_LAG});return k}
function tcfTest(){const f=Math.min(tcfN(),holdOf().meds||0);if(!CAR||!canPay(TCF_TEST))return -1;money(-TCF_TEST);CAR.tcf=0;if(f>0)addHold('meds',-f);radio('ops',f?'tcf.found':'tcf.clean',{count:f});return f}
function tcfDay(){if(!CAR||!CAR.tcfP)return 0;const d=CAR.day||0;let n=0;for(const P of CAR.tcfP.slice()){if(P.day>d)continue;CAR.tcfP=CAR.tcfP.filter(x=>x!==P);n++;
    const f=SITE[P.s]&&SITE[P.s].own;if(f&&FAC[f])addRep(f,-Math.min(10,2+P.n));tprAdd(P.s,-Math.min(10,P.n));radio('ops','tcf.caught',{place:siteName(P.s),count:P.n})}
  if((holdOf().meds||0)<tcfN())CAR.tcf=holdOf().meds||0;return n}
{const bg0=buyGood;buyGood=function(s,g,n){const got=bg0.apply(this,arguments);if(s&&g==='meds'&&got>0)tcfOnBuy(s.id,got);return got}}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&g==='meds'&&sold>0&&got>0)tcfOnSell(s.id,sold);return got}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tcfD===CAR.day)return;if(CAR.tcfD!==undefined)tcfDay();CAR.tcfD=CAR.day}}
function tcfHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town')return'';const m=holdOf().meds||0;let h='';
  if(tprOf(sid)<TCF_POOR)h+='<div class="item"><p>'+th('tcf.warn')+'</p></div>';
  if(m>0)h+='<div class="item"><p>'+th('tcf.offer',{count:m,cr:TCF_TEST})+'</p><div class="row">'+B(th('tcf.test'),()=>{tcfTest();renderUI()},{k:'tcft',off:!canPay(TCF_TEST)})+'</div></div>';
  return h?'<h3>'+th('tcf.title')+'</h3>'+h:''}
{const mk0=TAB.market;TAB.market=()=>mk0()+tcfHTML(G&&G.market?G.market.site:null)}
