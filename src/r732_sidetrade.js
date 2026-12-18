// Round 732: crew side trade. Now and then one of your crew asks to bring a few crates of their own along and sell them on the side. They pay a freight fee up front and the crates ride in your hold. When you sell that good, the money for their share goes to them, and they're glad of it. If you haven't sold them within twelve days, they take the crates back, unhappy. Turning them down stings a little.
const TXC_CH=.04,TXC_GAP=8,TXC_OPEN=3,TXC_DUE=12,TXC_FEE=20;
function txcOf(){if(!CAR)return null;CAR.txc=CAR.txc||{ask:null,on:null};return CAR.txc}
function txcRoom(){return holdCap()-holdN()}
function txcAsk(r,m,g,n){const X=txcOf();if(!X||X.ask||X.on)return null;if((r===undefined?Math.random():r)>=TXC_CH)return null;if((CAR.day||0)<(CAR.txcNext||0))return null;
  const L=CAR.crew.filter(x=>x.st==='ok'&&!x.away);m=m||pick(L);if(!m||!L.includes(m))return null;g=g||pick(Object.keys(GOODS).filter(k=>!GOODS[k].ill));n=n||2+Math.floor(Math.random()*3);
  X.ask={id:m.id,g,n,day0:CAR.day||0};radio('ops','txc.ask',{name:mercName(m),good:goodName(g),count:n});return X.ask}
function txcYes(){const X=txcOf();const A=X&&X.ask;if(!A)return'none';const m=crewById(A.id);if(!m){X.ask=null;return'none'}if(txcRoom()<A.n)return'room';
  addHold(A.g,A.n);money(TXC_FEE*A.n);X.on={id:A.id,g:A.g,n:A.n,left:A.n,day0:CAR.day||0};X.ask=null;CAR.txcNext=(CAR.day||0)+TXC_GAP;return''}
function txcNo(){const X=txcOf();const A=X&&X.ask;if(!A)return false;const m=crewById(A.id);if(m)m.mood=clamp(m.mood-3,0,100);X.ask=null;CAR.txcNext=(CAR.day||0)+TXC_GAP;return true}
function txcSold(g,sold,got){const X=txcOf();const O=X&&X.on;if(!O||O.g!==g||!(sold>0))return 0;const k=Math.min(sold,O.left);const share=Math.round(got*k/sold);money(-share);O.left-=k;
  if(O.left<=0){const m=crewById(O.id);if(m){m.mood=clamp(m.mood+8,0,100);radio('ops','txc.done',{name:mercName(m)})}X.on=null}return share}
function txcDay(r){const X=txcOf();if(!X)return 0;const d=CAR.day||0;if(X.ask&&d-X.ask.day0>=TXC_OPEN)X.ask=null;
  const O=X.on;if(O&&d-O.day0>=TXC_DUE){const m=crewById(O.id);const back=Math.min(O.left,holdOf()[O.g]||0);if(back)addHold(O.g,-back);X.on=null;
    if(m){m.mood=clamp(m.mood-6,0,100);radio('ops','txc.late',{name:mercName(m),count:back})}return -1}
  return txcAsk(r)?1:0}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(sold>0&&got>0)txcSold(g,sold,got);return got}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.txcD===CAR.day)return;if(CAR.txcD!==undefined)txcDay();CAR.txcD=CAR.day}}
function txcHTML(){const X=CAR&&CAR.txc;if(!X||(!X.ask&&!X.on))return'';let h='<h3>'+th('txc.title')+'</h3>';const d=CAR.day||0;
  if(X.ask){const A=X.ask,m=crewById(A.id);if(m)h+='<div class="item"><p>'+th('txc.line',{name:mercName(m),good:goodName(A.g),count:A.n,cr:TXC_FEE*A.n})+'</p>'+
    B(th('txc.yes'),()=>{txcYes();renderUI()},{k:'txcy',off:txcRoom()<A.n})+B(th('txc.no'),()=>{txcNo();renderUI()},{k:'txcn'})+'</div>'}
  if(X.on){const O=X.on,m=crewById(O.id);if(m)h+='<div class="item"><p class="small">'+th('txc.on',{name:mercName(m),good:goodName(O.g),count:O.left,days:Math.max(0,O.day0+TXC_DUE-d)})+'</p></div>'}return h}
{const cr0=TAB.crew;TAB.crew=()=>cr0()+txcHTML()}
