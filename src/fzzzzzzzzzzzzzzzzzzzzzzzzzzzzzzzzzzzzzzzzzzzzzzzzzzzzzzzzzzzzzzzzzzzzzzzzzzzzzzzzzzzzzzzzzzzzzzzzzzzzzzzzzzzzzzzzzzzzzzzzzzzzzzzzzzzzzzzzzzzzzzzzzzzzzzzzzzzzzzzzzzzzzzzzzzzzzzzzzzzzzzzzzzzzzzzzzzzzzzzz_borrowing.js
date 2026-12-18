// Round 623: borrowing without asking. Razors, boots, books and coats wander around the bunkhouse. Jokers and the stingy borrow most, everyone else now and then. Between friends it is nothing, and they get a little closer. Otherwise the owner holds it against the borrower, and a hothead owner makes a scene about it. A row of lockers puts a stop to it.
function brwLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function brwBuy(){if(!CAR||CAR.brwL)return false;if(!canPay(3)){toast(t('brw.broke'),'bad');return false}CAR.cr-=3;CAR.brwL=1;return true}
function brwDay(rolls){if(!CAR||CAR.brwL)return'none';const ok=brwLive();if(ok.length<2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  for(const b of ok){const p=b.quirk==='joker'||b.trait==='cheap'?.25:.08;if(R()>=p)continue;
    const others=ok.filter(m=>m!==b);const o=others[Math.min(others.length-1,Math.floor(R()*others.length))];CAR.brwN=(CAR.brwN||0)+1;
    const add=(x,y,n)=>{x.rel[y.id]=clamp((x.rel[y.id]||0)+n,-100,100)};
    if((o.rel[b.id]||0)>=20){add(o,b,1);add(b,o,1);return'friends'}
    add(o,b,-2);if(o.quirk==='hothead'){add(o,b,-2);add(b,o,-2);o.mood=clamp((o.mood||0)-1,0,100);radio('m:'+mercName(o),'brw.row',{});return'row'}
    return'sore'}
  return'none'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.brwD===CAR.day)return;if(CAR.brwD!==undefined)brwDay();CAR.brwD=CAR.day}}
function brwHTML(){if(!CAR||CAR.brwL||!CAR.brwN||brwLive().length<2)return'';
  return'<div class="stat">'+th('brw.title',{count:CAR.brwN})+' '+B(th('brw.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{brwBuy();renderUI()},{k:'brwbuy'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+brwHTML()}
