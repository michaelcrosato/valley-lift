// Round 598: mice in the stores. In autumn and winter mice may move in from the cold, and once in they breed. Each day they get into something: the oven's flour, the snack machine, or the eggs from the coop. Traps catch them, a camp cat catches one a day, a dog sometimes does. A pious crew member feels bad when a trap goes off. In spring the mice head back outside.
function mseLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function mseTrap(){if(!CAR)return false;const M=CAR.mse=CAR.mse||{n:0,t:0,caught:0};if(M.t>=4)return false;if(!canPay(1)){toast(t('mse.broke'),'bad');return false}CAR.cr-=1;M.t++;return true}
function mseDay(roll,roll2){if(!CAR||!mseLive().length)return'none';const M=CAR.mse=CAR.mse||{n:0,t:0,caught:0};const s=seasonOf();
  const r=roll==null?Math.random():roll,r2=roll2==null?Math.random():roll2;
  if(s!=='autumn'&&s!=='winter'){if(M.n){M.n=0;radio('ops','mse.gone',{});return'gone'}return'none'}
  if(!M.n){if(r<.1){M.n=1;radio('ops','mse.arrive',{});return'arrive'}return'none'}
  let k=0;const pk=CAR.pet&&CAR.pet.k;if(pk==='cat'||(pk==='dog'&&r2<.5))k++;for(let i=0;i<M.t;i++)if(r<.3)k++;k=Math.min(k,M.n);
  if(k){M.n-=k;M.caught+=k;if(M.t){const p=mseLive().find(m=>m.quirk==='pious');if(p)p.mood=clamp((p.mood||0)-1,0,100)}if(!M.n){radio('ops','mse.clear',{});return'clear'}}
  if(r2<.2&&M.n<6)M.n++;
  if(CAR.ovn&&(CAR.ovnF||0)>0&&M.n>=2){CAR.ovnF--;radio('ops','mse.flour',{});return'flour'}
  if(CAR.vnd&&CAR.vnd.s>0){CAR.vnd.s--;return'snack'}if((CAR.henEggs||0)>0){CAR.henEggs--;return'eggs'}return k?'caught':'nest'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mseD===CAR.day)return;if(CAR.mseD!==undefined)mseDay();CAR.mseD=CAR.day}}
function mseHTML(){if(!CAR||!mseLive().length)return'';const M=CAR.mse||{n:0,t:0};if(!M.n&&!M.t)return'';
  let h='<div class="stat">'+(M.n?th('mse.have',{count:M.n}):th('mse.none'))+' '+th('mse.traps',{count:M.t});
  if(M.t<4)h+=' '+B(th('mse.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{mseTrap();renderUI()},{k:'msebuy'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mseHTML()}
