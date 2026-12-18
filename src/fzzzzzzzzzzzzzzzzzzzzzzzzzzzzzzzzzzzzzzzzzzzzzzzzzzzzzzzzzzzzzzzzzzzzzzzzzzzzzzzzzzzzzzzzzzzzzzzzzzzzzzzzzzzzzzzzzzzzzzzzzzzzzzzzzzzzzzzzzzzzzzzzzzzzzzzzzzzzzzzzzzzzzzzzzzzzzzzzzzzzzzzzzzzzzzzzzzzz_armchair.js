// Round 619: the good armchair. There is one properly comfortable chair in the common room, and somebody sits in it every evening. Left to themselves, an old hand claims it by seniority, a hothead grabs it, and otherwise whoever had it yesterday keeps it out of habit. If the same person holds it three evenings running, the others start to resent them a little each night. You can set a rota instead, so whoever has had it least gets it next, though an old hand or a hothead may grumble about losing their seat.
function acrLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function acrBuy(){if(!CAR||CAR.acr)return false;if(!canPay(2)){toast(t('acr.broke'),'bad');return false}CAR.cr-=2;CAR.acr={rota:0,h:null,run:0};return true}
function acrRota(on){if(!CAR||!CAR.acr)return false;CAR.acr.rota=on?1:0;return true}
function acrPick(ok){const A=CAR.acr;if(A.rota)return ok.slice().sort((a,b)=>(a.acrN||0)-(b.acrN||0))[0];
  return ok.find(m=>m.quirk==='veteran')||ok.find(m=>m.quirk==='hothead')||ok.find(m=>m.id===A.h)||ok[0]}
function acrDay(rolls){const A=CAR&&CAR.acr;if(!A)return'none';const ok=acrLive();if(ok.length<2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const h=acrPick(ok);A.run=h.id===A.h?A.run+1:1;A.h=h.id;h.acrN=(h.acrN||0)+1;h.mood=clamp((h.mood||0)+1,0,100);
  if(A.rota){for(const m of ok)if(m!==h&&(m.quirk==='veteran'||m.quirk==='hothead')&&R()<.2)m.mood=clamp((m.mood||0)-1,0,100)}
  else if(A.run>=3){for(const m of ok)if(m!==h)m.rel[h.id]=clamp((m.rel[h.id]||0)-1,-100,100);if(A.run===3){const o=ok.find(m=>m!==h);o&&radio('m:'+mercName(o),'acr.hog',{})}}
  return h}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.acrD===CAR.day)return;if(CAR.acrD!==undefined)acrDay();CAR.acrD=CAR.day}}
function acrHTML(){if(!CAR||acrLive().length<2)return'';const A=CAR.acr;
  if(!A)return'<div class="stat">'+th('acr.title')+' '+B(th('acr.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{acrBuy();renderUI()},{k:'acrbuy'})+'</div>';
  const h=(CAR.crew||[]).find(m=>m.id===A.h&&m.st!=='dead');let s='<div class="stat">'+(h?th('acr.who',{name:mercName(h),count:A.run})+' ':'');
  return s+th(A.rota?'acr.rota_on':'acr.rota_off')+' '+B(th(A.rota?'acr.free':'acr.set'),()=>{acrRota(!A.rota);renderUI()},{k:'acrrota'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+acrHTML()}
