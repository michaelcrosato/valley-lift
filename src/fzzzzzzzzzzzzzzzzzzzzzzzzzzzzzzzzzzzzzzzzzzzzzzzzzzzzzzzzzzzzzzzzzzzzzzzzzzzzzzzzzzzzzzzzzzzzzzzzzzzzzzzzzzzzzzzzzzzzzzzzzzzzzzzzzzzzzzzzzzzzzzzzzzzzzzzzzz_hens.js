// Round 575: a hen coop. Three hens lay eggs every day, fewer in winter. When the camp has a cook, the eggs turn into a big breakfast every few days, and spare eggs sell in town. A fox may come for the hens unless the coop has a fence, and in spring a broody hen can raise a chick.
function henLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function henBuy(){if(!CAR||CAR.henN!==undefined)return false;if(!canPay(4)){toast(t('hen.broke'),'bad');return false}CAR.cr-=4;CAR.henN=3;CAR.henEggs=0;return true}
function henFence(){if(!CAR||CAR.henN===undefined||CAR.henFence)return false;if(!canPay(2)){toast(t('hen.broke'),'bad');return false}CAR.cr-=2;CAR.henFence=true;return true}
function henDay(roll){if(!CAR||!CAR.henN||CAR.henDD===CAR.day)return'none';CAR.henDD=CAR.day;const r=roll==null?Math.random():roll;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  const win=seasonOf()==='winter';CAR.henEggs=Math.min(30,(CAR.henEggs||0)+(win?Math.floor(CAR.henN/2):CAR.henN));
  if(!CAR.henFence&&r<.05){CAR.henN--;for(const m of henLive())up(m,-1);radio('pilot','pilot.hen_fox',{});return'fox'}
  if(seasonOf()==='spring'&&r>=.05&&r<.15&&CAR.henN<6){CAR.henN++;for(const m of henLive())if(m.quirk==='homesick'||m.quirk==='romantic')up(m,1);return'chick'}
  const ck=henLive().find(m=>m.quirk==='cook');
  if(ck&&CAR.henEggs>=3&&(CAR.henBf===undefined||(CAR.day||0)-CAR.henBf>=3)){CAR.henBf=CAR.day||0;CAR.henEggs-=3;for(const m of henLive())up(m,1);up(ck,1);radio('m:'+mercName(ck),'hen.breakfast',{});return'breakfast'}
  return'eggs'}
function henSell(){if(!CAR||(CAR.henEggs||0)<6)return 0;const n=Math.floor(CAR.henEggs/6);CAR.henEggs%=6;CAR.cr=(CAR.cr||0)+n;return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.henD===CAR.day)return;if(CAR.henD!==undefined)henDay();CAR.henD=CAR.day}}
function henHTML(){if(!CAR)return'';if(CAR.henN===undefined)return'<div class="stat">'+th('hen.title')+' '+B(th('hen.buy')+' '+t('ui.cr',{cr:nf(4)}),()=>{henBuy();renderUI()},{k:'henbuy'})+'</div>';
  if(!CAR.henN)return'<div class="stat">'+th('hen.empty')+'</div>';
  return'<div class="stat">'+th('hen.have',{count:CAR.henN})+' '+th('hen.eggs',{count:CAR.henEggs||0})+((CAR.henEggs||0)>=6?' '+B(th('hen.sell'),()=>{henSell();renderUI()},{k:'hensell'}):'')+(CAR.henFence?'':' '+B(th('hen.fence')+' '+t('ui.cr',{cr:nf(2)}),()=>{henFence();renderUI()},{k:'henfence'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+henHTML()}
// Round 576: a hen keeper and a rooster. A pious, loner or homesick crew member takes over the coop, gathers an extra egg each day and enjoys the quiet work. A tough keeper chases a fox away before it reaches the hens. A rooster means more chicks in spring, but it crows at dawn, and hotheads hate that.
function henKeeper(){if(!CAR||!CAR.henN)return null;const L=henLive();return L.find(m=>m.quirk==='pious')||L.find(m=>m.quirk==='loner')||L.find(m=>m.quirk==='homesick')||null}
function henRooster(){if(!CAR||!CAR.henN||CAR.henRoo)return false;if(!canPay(2)){toast(t('hen.broke'),'bad');return false}CAR.cr-=2;CAR.henRoo=true;return true}
{const base=henDay;henDay=function(roll){if(!CAR||!CAR.henN||CAR.henDD===CAR.day)return base(roll);const r=roll==null?Math.random():roll;const k=henKeeper();
  const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};let guard=false;if(k&&k.trait==='tough'&&!CAR.henFence){CAR.henFence=true;guard=true}
  let res=base(r);if(guard){CAR.henFence=false;if(r<.05){up(k,2);radio('m:'+mercName(k),'hen.chased',{});res='chased'}}
  if(k){CAR.henEggs=Math.min(30,(CAR.henEggs||0)+1);if((CAR.day||0)%3===0)up(k,1)}
  if(CAR.henRoo){if(res==='eggs'&&seasonOf()==='spring'&&r>=.15&&r<.25&&CAR.henN<6){CAR.henN++;for(const m of henLive())if(m.quirk==='homesick'||m.quirk==='romantic')up(m,1);res='chick'}
    if((CAR.day||0)%3===0)for(const m of henLive())if(m.quirk==='hothead')up(m,-1)}
  return res}}
{const base=henHTML;henHTML=function(){const h=base();if(!CAR||!CAR.henN)return h;const k=henKeeper();
  const add=(k?' '+th('hen.keeper',{name:mercName(k)}):'')+(CAR.henRoo?' '+th('hen.roo_have'):' '+B(th('hen.roo')+' '+t('ui.cr',{cr:nf(2)}),()=>{henRooster();renderUI()},{k:'henroo'}));
  return h.replace(/<\/div>$/,add+'</div>')}}
