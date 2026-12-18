// Round 669: money home. Homesick crew worry about the people they left behind. Once a week they think about home: if money went home in the last two weeks they feel better for it, and if not they fret. You can wire part of the pay home for them through the ops radio for a small fee, once a week each. It cheers them up and they remember it.
const RMT_FEE=2;
function rmtUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function rmtRecent(m){return m.rmtD!==undefined&&(CAR.day||0)-m.rmtD<14}
function rmtCan(m){return!!m&&m.st==='ok'&&m.quirk==='homesick'&&(m.rmtD===undefined||(CAR.day||0)-m.rmtD>=7)}
function rmtSend(m){if(!CAR||!rmtCan(m))return false;if(!canPay(RMT_FEE)){toast(t('rmt.broke'),'bad');return false}
  CAR.cr-=RMT_FEE;m.rmtD=CAR.day||0;rmtUp(m,4);CAR.rmtN=(CAR.rmtN||0)+1;
  if(!(m.hist||[]).some(x=>x&&x.k==='hist.rmt_sent')){m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.rmt_sent',v:{}})}
  radio('m:'+mercName(m),'rmt.thanks',{});return true}
function rmtDay(){if(!CAR)return'none';if((CAR.day||0)%7!==1)return'none';const res={ok:0,fret:0};
  for(const m of bnkAll()){if(m.quirk!=='homesick')continue;if(rmtRecent(m)){rmtUp(m,1);res.ok++}else{rmtUp(m,-1);res.fret++}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rmtDD===CAR.day)return;if(CAR.rmtDD!==undefined)rmtDay();CAR.rmtDD=CAR.day}}
function rmtHTML(){if(!CAR)return'';const L=bnkAll().filter(rmtCan);if(!L.length)return'';
  return'<div class="stat">'+th('rmt.wait',{count:L.length})+' '+L.slice(0,3).map(m=>B(th('rmt.send',{name:mercName(m)})+' '+t('ui.cr',{cr:nf(RMT_FEE)}),()=>{rmtSend(m);renderUI()},{k:'rmtB'+m.id})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+rmtHTML()}
