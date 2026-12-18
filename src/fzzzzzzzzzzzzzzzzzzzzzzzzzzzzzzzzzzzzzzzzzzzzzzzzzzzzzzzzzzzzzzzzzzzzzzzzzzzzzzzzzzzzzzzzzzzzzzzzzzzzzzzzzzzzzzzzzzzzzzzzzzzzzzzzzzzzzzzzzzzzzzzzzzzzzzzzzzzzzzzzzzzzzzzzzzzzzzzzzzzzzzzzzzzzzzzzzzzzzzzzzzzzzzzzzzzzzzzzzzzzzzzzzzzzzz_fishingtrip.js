// Round 653: fishing trips. Once the base has a few fishing rods, every sixth day someone slips off to the river: a veteran or loner if there is one, otherwise whoever is feeling lowest. They take their best friend along, unless they're a loner, and come back calmer either way. Half the time they bring fish home, and if there's a cook on the crew everyone gets a fish supper.
function rodLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function rodUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function rodBuy(){if(!CAR||CAR.rods)return false;if(!canPay(1)){toast(t('rod.broke'),'bad');return false}CAR.cr-=1;CAR.rods=1;return true}
function rodDay(rolls){if(!CAR||!CAR.rods)return'none';if((CAR.day||0)%6!==1)return'none';const ok=rodLive();if(!ok.length)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const an=ok.find(m=>m.quirk==='veteran'||m.quirk==='loner')||ok.slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0];rodUp(an,2);const res={an};
  if(an.quirk!=='loner'){let f=null,fv=19;for(const o of ok)if(o!==an&&(an.rel[o.id]||0)>fv){fv=an.rel[o.id];f=o}
    if(f){rodUp(f,1);an.rel[f.id]=clamp((an.rel[f.id]||0)+2,-100,100);f.rel[an.id]=clamp((f.rel[an.id]||0)+2,-100,100);res.with=f}}
  if(R()<.5){CAR.rodF=(CAR.rodF||0)+1;res.fish=true;if(ok.some(m=>m.quirk==='cook')){for(const m of ok)rodUp(m,1);res.supper=true}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rodD===CAR.day)return;if(CAR.rodD!==undefined)rodDay();CAR.rodD=CAR.day}}
function rodHTML(){if(!CAR)return'';if(!CAR.rods)return'<div class="stat">'+th('rod.pitch')+' '+B(th('rod.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{rodBuy();renderUI()},{k:'rodB'})+'</div>';
  return'<div class="stat">'+th('rod.count',{count:CAR.rodF||0})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+rodHTML()}
