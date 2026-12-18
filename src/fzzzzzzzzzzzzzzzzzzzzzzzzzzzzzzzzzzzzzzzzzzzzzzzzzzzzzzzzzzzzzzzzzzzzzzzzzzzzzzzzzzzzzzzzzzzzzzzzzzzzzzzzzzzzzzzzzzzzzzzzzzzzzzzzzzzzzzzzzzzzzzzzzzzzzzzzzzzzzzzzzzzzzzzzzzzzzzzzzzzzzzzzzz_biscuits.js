// Round 609: the biscuit tin. Everyone takes one biscuit a day with their tea, and a full tin should last a while. A greedy crew member may quietly help themselves to extra. When the tin is empty too soon, the crew go looking for whoever ate them. A sharp crew member usually works it out and the thief is in trouble with everyone, but sometimes the wrong person gets the blame.
function bscLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function bscBuy(){if(!CAR||CAR.bsc)return false;if(!canPay(1)){toast(t('bsc.broke'),'bad');return false}CAR.cr-=1;CAR.bsc={b:12,n:0,fill:CAR.day||0,caught:0};return true}
function bscFill(){const T=CAR&&CAR.bsc;if(!T||T.b>=12)return false;if(!canPay(1)){toast(t('bsc.broke'),'bad');return false}CAR.cr-=1;T.b=12;T.fill=CAR.day||0;return true}
function bscDay(rolls){const T=CAR&&CAR.bsc;if(!T)return'none';const ok=bscLive().filter(m=>m.st==='ok');if(!ok.length)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  if(T.b<=0){if((CAR.day||0)%3===0)radio('m:'+mercName(ok[0]),'bsc.empty',{});return'empty'}
  for(const m of ok){if(T.b<=0)break;T.b--;T.n++;m.mood=clamp((m.mood||0)+1,0,100);if(m.trait==='greedy'&&R()<.3&&T.b>0){const x=Math.min(2,T.b);T.b-=x;T.n+=x;m.bscX=(m.bscX||0)+x}}
  if(T.b>0||(CAR.day||0)-T.fill>=3)return'ate';
  const thief=ok.filter(m=>m.bscX>0).sort((a,b)=>b.bscX-a.bscX)[0];if(!thief)return'ate';
  const p=ok.some(m=>m!==thief&&m.trait==='sharp')?.8:.5;
  if(R()<p){for(const m of bscLive())if(m!==thief)m.rel[thief.id]=clamp((m.rel[thief.id]||0)-4,-100,100);thief.mood=clamp((thief.mood||0)-2,0,100);thief.bscX=0;T.caught++;
    radio('m:'+mercName(ok.find(m=>m!==thief)||thief),'bsc.caught',{name:mercName(thief)});return'caught'}
  const inn=ok.find(m=>m!==thief);if(!inn)return'ate';inn.mood=clamp((inn.mood||0)-3,0,100);radio('m:'+mercName(inn),'bsc.blamed',{});return'blamed'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bscD===CAR.day)return;if(CAR.bscD!==undefined)bscDay();CAR.bscD=CAR.day}}
function bscHTML(){if(!CAR||!bscLive().length)return'';const T=CAR.bsc;
  if(!T)return'<div class="stat">'+th('bsc.title')+' '+B(th('bsc.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{bscBuy();renderUI()},{k:'bscbuy'})+'</div>';
  let h='<div class="stat">'+th('bsc.have',{count:T.b});if(T.caught)h+=' '+th('bsc.thefts',{count:T.caught});
  if(T.b<12)h+=' '+B(th('bsc.fill')+' '+t('ui.cr',{cr:nf(1)}),()=>{bscFill();renderUI()},{k:'bscfill'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+bscHTML()}
