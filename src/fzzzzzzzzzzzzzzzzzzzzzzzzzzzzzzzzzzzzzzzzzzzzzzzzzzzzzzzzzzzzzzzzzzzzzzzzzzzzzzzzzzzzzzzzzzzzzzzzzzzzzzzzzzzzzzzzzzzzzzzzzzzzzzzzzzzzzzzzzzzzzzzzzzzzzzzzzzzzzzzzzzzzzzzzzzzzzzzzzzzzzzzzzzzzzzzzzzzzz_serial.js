// Round 620: the radio serial. With a wireless set in the common room, the crew can follow the town station's weekly drama, twelve episodes a series. The romantics, the storytellers and the homesick love it, most enjoy it, and the loners don't care. A fan who is hurt or away misses an episode and minds, but a storyteller who heard it will tell them what happened. Episode six ends on a cliffhanger, and the finale is the talk of the base.
const SRL_FAN=m=>m.quirk==='romantic'||m.quirk==='storyteller'||m.quirk==='homesick';
function srlLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function srlBuy(){if(!CAR||CAR.srl)return false;if(!canPay(2)){toast(t('srl.broke'),'bad');return false}CAR.cr-=2;CAR.srl={ep:0,n:0};return true}
function srlDay(){const S=CAR&&CAR.srl;if(!S)return'none';const d=CAR.day||0;if(d%7!==2||S.last===d)return'none';const all=srlLive();const ok=all.filter(m=>m.st==='ok');if(!ok.length)return'none';
  S.last=d;S.ep++;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  for(const m of ok)up(m,SRL_FAN(m)?2:m.quirk==='loner'?0:1);
  const missed=all.filter(m=>m.st!=='ok'&&SRL_FAN(m));for(const m of missed){up(m,-1);m.srlMiss=(m.srlMiss||0)+1}
  const teller=ok.find(m=>m.quirk==='storyteller');if(teller)for(const m of missed){up(m,1);m.srlMiss=0;m.rel[teller.id]=clamp((m.rel[teller.id]||0)+2,-100,100);teller.rel[m.id]=clamp((teller.rel[m.id]||0)+2,-100,100)}
  const fan=ok.find(SRL_FAN);let out='ep';
  if(S.ep===6){out='cliff';fan&&radio('m:'+mercName(fan),'srl.cliff',{})}
  if(S.ep>=12){out='finale';for(const m of ok)if(SRL_FAN(m)){up(m,3);m.hist&&m.hist.push({d,k:'hist.srl_finale'})}fan&&radio('m:'+mercName(fan),'srl.finale',{});S.ep=0;S.n++}
  return{out,heard:ok.length,missed:missed.length,told:teller?missed.length:0}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.srlD===CAR.day)return;if(CAR.srlD!==undefined)srlDay();CAR.srlD=CAR.day}}
function srlHTML(){if(!CAR||!srlLive().length)return'';const S=CAR.srl;
  if(!S)return'<div class="stat">'+th('srl.title')+' '+B(th('srl.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{srlBuy();renderUI()},{k:'srlbuy'})+'</div>';
  return'<div class="stat">'+th('srl.have',{count:S.ep})+(S.n?' '+th('srl.series',{count:S.n}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+srlHTML()}
