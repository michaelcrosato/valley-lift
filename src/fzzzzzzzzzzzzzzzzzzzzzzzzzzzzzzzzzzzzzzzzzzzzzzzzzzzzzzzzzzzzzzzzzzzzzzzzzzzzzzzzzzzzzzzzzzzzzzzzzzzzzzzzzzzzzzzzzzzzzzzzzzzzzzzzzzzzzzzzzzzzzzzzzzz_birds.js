// Round 566: a bird feeder by the mess door. A patient member of the crew keeps a list of every kind of bird that visits. Each season brings different birds, so finishing the list takes a full year. A new bird on the list cheers the watcher, and the whole camp gathers when the list is complete.
const BWD_SP={spring:['swallow','crane','wren'],summer:['kingfisher','heron','finch'],autumn:['kestrel','grouse','woodpecker'],winter:['owl','eagle','sparrow']};
function bwdLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function bwdWatcher(){const L=bwdLive();return L.find(m=>m.quirk==='loner'||m.quirk==='pious')||L.find(m=>m.trait==='sharp')||L[0]||null}
function bwdBuy(){if(!CAR||CAR.bwdHave)return false;if(!canPay(2)){toast(t('bwd.broke'),'bad');return false}CAR.cr-=2;CAR.bwdHave=true;CAR.bwdSeen=CAR.bwdSeen||[];return true}
function bwdWatch(roll){if(!CAR||!CAR.bwdHave||CAR.bwdDone)return'none';const w=bwdWatcher();if(!w)return'none';const pool=BWD_SP[seasonOf()]||[];if(!pool.length)return'none';
  const sp=pool[Math.min(pool.length-1,Math.floor((roll==null?Math.random():roll)*pool.length))];const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  if(CAR.bwdSeen.includes(sp)){up(w,1);return'again'}CAR.bwdSeen.push(sp);up(w,2);for(const m of bwdLive())if(m!==w)up(m,1);
  radio('m:'+mercName(w),'bwd.new',{bird:t('bwd.sp_'+sp)});
  if(CAR.bwdSeen.length>=12){CAR.bwdDone=true;for(const m of bwdLive())up(m,3);w.loy=(w.loy||0)+2;radio('pilot','pilot.bwd_done',{name:mercName(w)});return'done'}return'new'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bwdD===CAR.day)return;if(CAR.bwdD!==undefined&&CAR.day%4===0)bwdWatch();CAR.bwdD=CAR.day}}
function bwdHTML(){if(!CAR)return'';if(!CAR.bwdHave)return'<div class="stat">'+th('bwd.title')+' '+B(th('bwd.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{bwdBuy();renderUI()},{k:'bwdbuy'})+'</div>';
  if(CAR.bwdDone)return'<div class="stat">'+th('bwd.complete')+'</div>';return'<div class="stat">'+th('bwd.list',{n:nf(CAR.bwdSeen.length)})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+bwdHTML()}
