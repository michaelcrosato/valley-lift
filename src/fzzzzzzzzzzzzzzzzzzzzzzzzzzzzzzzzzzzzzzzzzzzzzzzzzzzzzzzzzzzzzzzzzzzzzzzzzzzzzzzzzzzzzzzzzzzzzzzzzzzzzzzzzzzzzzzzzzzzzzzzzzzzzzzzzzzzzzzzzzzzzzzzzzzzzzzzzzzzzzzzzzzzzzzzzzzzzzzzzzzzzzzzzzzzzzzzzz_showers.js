// Round 617: the hot water tank. The bunkhouse has one small tank, good for three hot showers a morning, and one fewer in winter when the pipes are cold. The early risers (the swift and the old hands) get there first, and anyone who had a cold one yesterday goes next. A greedy merc may take a long one and use up two. Whoever is left gets a cold shower and grumbles, except the tough, who don't care, and they hold it against whoever took the long one. A bigger tank fixes most of it.
const HWT_EARLY=m=>m.trait==='swift'||m.quirk==='veteran';
function hwtLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function hwtCap(){return(CAR&&CAR.hwtBig?6:3)-(seasonOf()==='winter'?1:0)}
function hwtBuy(){if(!CAR||CAR.hwtBig)return false;if(!canPay(4)){toast(t('hwt.broke'),'bad');return false}CAR.cr-=4;CAR.hwtBig=1;return true}
function hwtQueue(list){return list.filter(HWT_EARLY).concat(list.filter(m=>!HWT_EARLY(m)&&m.hwtC),list.filter(m=>!HWT_EARLY(m)&&!m.hwtC))}
function hwtDay(rolls){if(!CAR)return'none';const ok=hwtLive();if(!ok.length)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  let hot=hwtCap();const hogs=[],cold=[];
  for(const m of hwtQueue(ok)){if(hot>0){m.hwtC=0;if(m.trait==='greedy'&&R()<.3){hot=Math.max(0,hot-2);hogs.push(m);m.mood=clamp((m.mood||0)+1,0,100)}else hot--;continue}
    m.hwtC=1;cold.push(m);if(m.trait==='tough')continue;m.mood=clamp((m.mood||0)-1,0,100);for(const h of hogs)m.rel[h.id]=clamp((m.rel[h.id]||0)-2,-100,100)}
  CAR.hwtCold=cold.length;const moan=cold.find(m=>m.trait!=='tough');if(cold.length>=2&&moan&&(CAR.day||0)%3===0)radio('m:'+mercName(moan),hogs.length?'hwt.hog':'hwt.cold',{});
  return{hot:ok.length-cold.length,cold:cold.length,long:hogs.length}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hwtD===CAR.day)return;if(CAR.hwtD!==undefined)hwtDay();CAR.hwtD=CAR.day}}
function hwtHTML(){if(!CAR||!CAR.hwtCold||hwtLive().length<2)return'';let h='<div class="stat">'+th('hwt.title',{count:CAR.hwtCold});
  if(!CAR.hwtBig)h+=' '+B(th('hwt.buy')+' '+t('ui.cr',{cr:nf(4)}),()=>{hwtBuy();renderUI()},{k:'hwtbuy'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hwtHTML()}
