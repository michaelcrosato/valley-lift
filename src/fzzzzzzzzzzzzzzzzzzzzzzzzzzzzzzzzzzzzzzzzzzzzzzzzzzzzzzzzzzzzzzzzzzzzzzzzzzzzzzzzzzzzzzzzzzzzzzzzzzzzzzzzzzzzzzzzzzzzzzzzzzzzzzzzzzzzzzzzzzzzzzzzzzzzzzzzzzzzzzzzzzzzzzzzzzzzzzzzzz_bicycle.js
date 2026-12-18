// Round 601: the base bicycle. One crew member a day takes it down the valley road to town and back. A loner always claims it first, a swift crew member enjoys the ride most, and otherwise it goes to whoever is lowest in spirits. Tyres go flat now and then and wait for a patch, and a hothead who rides too fast can come off it.
function bikLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function bikBuy(){if(!CAR||CAR.bik)return false;if(!canPay(3)){toast(t('bik.broke'),'bad');return false}CAR.cr-=3;CAR.bik={n:0,flat:0};return true}
function bikFix(){const K=CAR&&CAR.bik;if(!K||!K.flat)return false;if(!canPay(1)){toast(t('bik.broke'),'bad');return false}CAR.cr-=1;K.flat=0;return true}
function bikRider(){const ok=bikLive().filter(m=>m.st==='ok');return ok.find(m=>m.quirk==='loner')||ok.find(m=>m.trait==='swift')||ok.slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0]||null}
function bikDay(roll,roll2){const K=CAR&&CAR.bik;if(!K)return'none';if(K.flat)return'flat';const s=bikRider();if(!s)return'none';
  const r=roll==null?Math.random():roll,r2=roll2==null?Math.random():roll2;
  if(s.quirk==='hothead'&&r<.05){s.st='hurt';s.hp=Math.min(s.hp||100,80);s.hurtT=0;K.flat=1;radio('m:'+mercName(s),'bik.crash',{});return'crash'}
  K.n++;s.mood=clamp((s.mood||0)+2+(s.trait==='swift'?1:0),0,100);
  if(r2<.1){K.flat=1;radio('m:'+mercName(s),'bik.puncture',{});return'puncture'}return'ride'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bikD===CAR.day)return;if(CAR.bikD!==undefined)bikDay();CAR.bikD=CAR.day}}
function bikHTML(){if(!CAR||!bikLive().length)return'';const K=CAR.bik;
  if(!K)return'<div class="stat">'+th('bik.title')+' '+B(th('bik.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{bikBuy();renderUI()},{k:'bikbuy'})+'</div>';
  let h='<div class="stat">'+th('bik.have',{count:K.n});if(K.flat)h+=' '+th('bik.flat')+' '+B(th('bik.fix')+' '+t('ui.cr',{cr:nf(1)}),()=>{bikFix();renderUI()},{k:'bikfix'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+bikHTML()}
