// Round 661: the crew kitty. Once a week everyone drops a little into a shared jar for something for the mess. Pious crew and cooks put in double. Greedy crew hold back. When the jar reaches ten, the crew buy something together (a dartboard, a record player, a proper coffee pot, a long table, a hammock), everyone cheers up, and anyone who never chipped in this time gets a few cold looks. You can top the jar up yourself.
const KTY_GOAL=10;
function ktyLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function ktyUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function ktyTop(){if(!CAR)return false;if(!canPay(1)){toast(t('kty.broke'),'bad');return false}CAR.cr-=1;CAR.ktyP=(CAR.ktyP||0)+3;ktyBuy();return true}
function ktyBuy(){if(!CAR||(CAR.ktyP||0)<KTY_GOAL)return null;CAR.ktyP-=KTY_GOAL;const n=CAR.ktyN||0;CAR.ktyN=n+1;const L=ktyLive();
  for(const m of L)ktyUp(m,2);const held=L.filter(m=>!m.ktyC);for(const h of held)for(const o of L)if(o!==h&&o.ktyC)o.rel[h.id]=clamp((o.rel[h.id]||0)-1,-100,100);
  for(const m of L)m.ktyC=false;radio('ops','kty.buy.'+(n%5),{});return{n:n+1,held}}
function ktyDay(){if(!CAR)return'none';if((CAR.day||0)%7!==3)return'none';let put=0;for(const m of ktyLive()){if(m.trait==='greedy')continue;const v=(m.quirk==='pious'||m.quirk==='cook')?2:1;put+=v;m.ktyC=true}
  CAR.ktyP=(CAR.ktyP||0)+put;return{put,buy:ktyBuy()}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ktyD===CAR.day)return;if(CAR.ktyD!==undefined)ktyDay();CAR.ktyD=CAR.day}}
function ktyHTML(){if(!CAR||ktyLive().length<2)return'';let s=th('kty.jar',{count:CAR.ktyP||0,goal:KTY_GOAL});if(CAR.ktyN)s+=' '+th('kty.n',{count:CAR.ktyN});
  return'<div class="stat">'+s+' '+B(th('kty.top')+' '+t('ui.cr',{cr:nf(1)}),()=>{ktyTop();renderUI()},{k:'ktyT'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ktyHTML()}
