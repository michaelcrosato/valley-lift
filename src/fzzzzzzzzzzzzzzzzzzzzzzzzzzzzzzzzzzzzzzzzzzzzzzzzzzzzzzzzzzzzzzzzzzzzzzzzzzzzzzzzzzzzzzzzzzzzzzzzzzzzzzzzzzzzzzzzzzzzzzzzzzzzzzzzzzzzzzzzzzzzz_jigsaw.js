// Round 555: a jigsaw puzzle on the mess table. Crew fit pieces through the day. Sharp crew are fastest and loners enjoy the quiet. A hothead now and then knocks pieces off the table. Finishing one lifts the whole camp, and the picture can be framed or broken up for another go.
function pzlLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function pzlBuy(){if(!CAR||CAR.pzlHave)return false;if(!canPay(2)){toast(t('pzl.broke'),'bad');return false}CAR.cr-=2;CAR.pzlHave=true;CAR.pzlP=0;return true}
function pzlDay(roll){if(!CAR||!CAR.pzlHave||CAR.pzlDone)return'none';const L=pzlLive();if(!L.length)return'none';const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};let add=0;
  for(const m of L){add+=m.trait==='sharp'?2:1;if(m.quirk==='loner')up(m,1)}
  const h=L.find(m=>m.quirk==='hothead');let r='work';
  if(h&&(roll==null?Math.random():roll)<.1){add=Math.max(0,add-3);up(h,-1);r='spill';radio('m:'+mercName(h),'pzl.spill',{})}
  CAR.pzlP=Math.min(30,(CAR.pzlP||0)+add);
  if(CAR.pzlP>=30){CAR.pzlDone=true;for(const m of L)up(m,2);CAR.pzlN=(CAR.pzlN||0)+1;radio('pilot','pilot.pzl_done',{});return'done'}return r}
function pzlUse(how){if(!CAR||!CAR.pzlDone)return false;if(how==='frame'){if(!canPay(1))return false;CAR.cr-=1;CAR.pzlFramed=(CAR.pzlFramed||0)+1;CAR.pzlHave=false}
  delete CAR.pzlDone;CAR.pzlP=0;return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.pzlD===CAR.day)return;if(CAR.pzlD!==undefined)pzlDay();CAR.pzlD=CAR.day}}
function pzlHTML(){if(!CAR)return'';const fr=CAR.pzlFramed?' '+th('pzl.framed',{count:CAR.pzlFramed}):'';
  if(!CAR.pzlHave)return'<div class="stat">'+th('pzl.title')+fr+' '+B(th('pzl.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{pzlBuy();renderUI()},{k:'pzlbuy'})+'</div>';
  if(CAR.pzlDone)return'<div class="stat">'+th('pzl.finished')+fr+' '+B(th('pzl.frame')+' '+t('ui.cr',{cr:nf(1)}),()=>{pzlUse('frame');renderUI()},{k:'pzlfr'})+' '+B(th('pzl.again'),()=>{pzlUse('again');renderUI()},{k:'pzlag'})+'</div>';
  return'<div class="stat">'+th('pzl.prog',{n:nf(CAR.pzlP||0)})+fr+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+pzlHTML()}
// Round 556: a hard puzzle and a picture wall. A 60-section puzzle costs more and finishing it lifts everyone further, with sharp crew earning a little loyalty for the work. Framed puzzles hang in the mess, and once a week the homesick crew stand looking at the pictures and feel a little better.
function pzlSize(){return CAR&&CAR.pzlHard?60:30}
function pzlBuyHard(){if(!CAR||CAR.pzlHave)return false;if(!canPay(4)){toast(t('pzl.broke'),'bad');return false}CAR.cr-=4;CAR.pzlHave=true;CAR.pzlHard=true;CAR.pzlP=0;return true}
{const od=pzlDay;pzlDay=function(roll){if(!CAR||!CAR.pzlHard)return od(roll);const keep=CAR.pzlP||0;const L=pzlLive();
  CAR.pzlP=0;/* the base counts to 30; a hard puzzle keeps its own count to 60 */let r=od(roll);CAR.pzlP=keep;
  if(r==='none')return r;let add=0;for(const m of L)add+=m.trait==='sharp'?2:1;if(r==='spill')add=Math.max(0,add-3);CAR.pzlP=Math.min(60,keep+add);
  if(CAR.pzlP>=60){CAR.pzlDone=true;CAR.pzlN=(CAR.pzlN||0)+1;for(const m of L){m.mood=clamp((m.mood||0)+3,0,100);if(m.trait==='sharp')m.loy=(m.loy||0)+1}radio('pilot','pilot.pzl_hard',{});return'done'}return r}}
{const ou=pzlUse;pzlUse=function(how){const r=ou(how);if(r)delete CAR.pzlHard;return r}}
function pzlWall(){if(!CAR||!CAR.pzlFramed)return 0;let n=0;const b=Math.min(3,CAR.pzlFramed);for(const m of pzlLive())if(m.quirk==='homesick'){m.mood=clamp((m.mood||0)+b,0,100);n++}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.pzlWD===CAR.day)return;if(CAR.pzlWD!==undefined&&CAR.day%7===0)pzlWall();CAR.pzlWD=CAR.day}}
{const oh=pzlHTML;pzlHTML=function(){let s=oh();if(!CAR||CAR.pzlHave)return s.replace(th('pzl.prog',{n:nf(CAR&&CAR.pzlP||0)}),th('pzl.prog_n',{n:nf(CAR&&CAR.pzlP||0),max:nf(pzlSize())}));
  return s+'<div class="stat">'+B(th('pzl.buy_hard')+' '+t('ui.cr',{cr:nf(4)}),()=>{pzlBuyHard();renderUI()},{k:'pzlhard'})+'</div>'}}
