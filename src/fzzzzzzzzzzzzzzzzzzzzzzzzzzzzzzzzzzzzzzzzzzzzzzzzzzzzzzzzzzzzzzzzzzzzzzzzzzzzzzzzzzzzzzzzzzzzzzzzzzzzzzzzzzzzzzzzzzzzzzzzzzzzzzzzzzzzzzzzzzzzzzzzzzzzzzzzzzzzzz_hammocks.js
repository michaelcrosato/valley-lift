// Round 581: hammocks between the trees. Outside winter, every other afternoon the crew drift out to nap in them. Loners want one most and enjoy it most. When there are more crew than hammocks, whoever is in the worst mood gets first pick, and a hothead left standing may tip someone out. Rain spoils the afternoon.
function hmkLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function hmkBuy(){if(!CAR||(CAR.hmkN||0)>=3)return false;if(!canPay(1)){toast(t('hmk.broke'),'bad');return false}CAR.cr-=1;CAR.hmkN=(CAR.hmkN||0)+1;return true}
function hmkDay(roll){if(!CAR||!CAR.hmkN||seasonOf()==='winter'||!hmkLive().length)return'none';if(CAR.hmkLast!==undefined&&(CAR.day||0)-CAR.hmkLast<2)return'none';CAR.hmkLast=CAR.day||0;
  const r=roll==null?Math.random():roll;if(r>.9)return'rain';const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  const Q=hmkLive().slice().sort((a,b)=>(b.quirk==='loner')-(a.quirk==='loner')||(a.mood||0)-(b.mood||0));const inn=Q.slice(0,CAR.hmkN),out=Q.slice(CAR.hmkN);
  const hot=out.find(m=>m.quirk==='hothead');if(hot&&r<.3&&inn.length){const v=inn[inn.length-1];inn[inn.length-1]=hot;up(v,-1);radio('m:'+mercName(v),'hmk.tipped',{});CAR.hmkTip=(CAR.hmkTip||0)+1}
  for(const m of inn)up(m,m.quirk==='loner'?2:1);return hot&&r<.3?'tipped':'nap'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hmkD===CAR.day)return;if(CAR.hmkD!==undefined)hmkDay();CAR.hmkD=CAR.day}}
function hmkHTML(){if(!CAR||!hmkLive().length)return'';const n=CAR.hmkN||0;
  return'<div class="stat">'+(n?th(seasonOf()==='winter'?'hmk.winter':'hmk.have',{count:n}):th('hmk.title'))+(n<3?' '+B(th(n?'hmk.more':'hmk.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{hmkBuy();renderUI()},{k:'hmkbuy'}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hmkHTML()}
