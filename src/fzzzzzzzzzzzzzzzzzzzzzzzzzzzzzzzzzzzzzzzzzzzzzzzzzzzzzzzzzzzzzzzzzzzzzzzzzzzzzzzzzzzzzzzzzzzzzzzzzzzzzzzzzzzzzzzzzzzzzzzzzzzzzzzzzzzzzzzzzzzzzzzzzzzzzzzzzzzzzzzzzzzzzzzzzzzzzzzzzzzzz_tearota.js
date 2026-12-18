// Round 604: the tea rota. Once there is a tea tin and a rota pinned up, the crew take turns making the morning tea, and whoever has made it least goes next. A good round of tea lifts everyone and warms the crew to the one who made it. A greedy crew member sometimes skips their turn, and the rest of the crew remember it.
function trtLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function trtBuy(){if(!CAR||CAR.trt)return false;if(!canPay(1)){toast(t('trt.broke'),'bad');return false}CAR.cr-=1;CAR.trt={tin:10,n:0,skip:0};return true}
function trtRestock(){const T=CAR&&CAR.trt;if(!T||T.tin>=20)return false;if(!canPay(1)){toast(t('trt.broke'),'bad');return false}CAR.cr-=1;T.tin=Math.min(20,T.tin+10);return true}
function trtNext(){const ok=trtLive().filter(m=>m.st==='ok');let best=null;for(const m of ok)if(!best||(m.tea||0)<(best.tea||0))best=m;return best}
function trtDay(roll){const T=CAR&&CAR.trt;if(!T)return'none';const s=trtNext();if(!s)return'none';
  if(T.tin<=0){if((CAR.day||0)%3===0)radio('m:'+mercName(s),'trt.out',{});return'out'}
  const r=roll==null?Math.random():roll,others=trtLive().filter(m=>m!==s&&m.st!=='leave');
  s.tea=(s.tea||0)+1;
  if(s.trait==='greedy'&&r<.4){T.skip++;for(const m of others)m.rel[s.id]=clamp((m.rel[s.id]||0)-3,-100,100);radio('m:'+mercName(s),'trt.skip',{});return'skip'}
  T.tin--;T.n++;for(const m of trtLive())if(m.st!=='leave')m.mood=clamp((m.mood||0)+1,0,100);for(const m of others)m.rel[s.id]=clamp((m.rel[s.id]||0)+1,-100,100);return'tea'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.trtD===CAR.day)return;if(CAR.trtD!==undefined)trtDay();CAR.trtD=CAR.day}}
function trtHTML(){if(!CAR||!trtLive().length)return'';const T=CAR.trt;
  if(!T)return'<div class="stat">'+th('trt.title')+' '+B(th('trt.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{trtBuy();renderUI()},{k:'trtbuy'})+'</div>';
  const nx=trtNext();let h='<div class="stat">'+th('trt.have',{count:T.n})+' '+th('trt.tin',{count:T.tin});if(nx)h+=' '+th('trt.next',{name:mercName(nx)});if(T.skip)h+=' '+th('trt.skips',{count:T.skip});
  if(T.tin<20)h+=' '+B(th('trt.more')+' '+t('ui.cr',{cr:nf(1)}),()=>{trtRestock();renderUI()},{k:'trtmore'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+trtHTML()}
