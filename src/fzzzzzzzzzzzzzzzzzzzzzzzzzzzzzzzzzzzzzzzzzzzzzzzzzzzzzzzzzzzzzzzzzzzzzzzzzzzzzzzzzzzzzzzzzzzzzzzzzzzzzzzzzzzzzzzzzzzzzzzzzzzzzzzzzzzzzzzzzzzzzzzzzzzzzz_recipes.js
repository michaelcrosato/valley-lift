// Round 570: a camp recipe book. The cook goes round the crew asking for a dish from home, homesick crew first, and cooks one every week or so. The one whose dish it is beams all evening. Six recipes fill the book, and then the pilot can sell copies in town or keep it as the camp's own.
function rcbLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function rcbCook(){return rcbLive().find(m=>m.quirk==='cook')||null}
function rcbNext(){const ids=CAR.rcbIds||[];const L=rcbLive().filter(m=>!ids.includes(m.id)&&m.quirk!=='cook');return L.find(m=>m.quirk==='homesick')||L[0]||null}
function rcbReady(){return!!CAR&&!CAR.rcbDone&&!!rcbCook()&&!!rcbNext()&&(CAR.rcbLast===undefined||(CAR.day||0)-CAR.rcbLast>=6)}
function rcbDinner(){if(!rcbReady())return'none';if(!canPay(2))return'broke';CAR.cr-=2;CAR.rcbLast=CAR.day||0;const ck=rcbCook(),g=rcbNext();const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  CAR.rcbIds=(CAR.rcbIds||[]).concat([g.id]);for(const m of rcbLive())up(m,1);up(g,g.quirk==='homesick'?2:1);up(ck,1);radio('m:'+mercName(g),'rcb.dish',{});
  if(CAR.rcbIds.length>=6){CAR.rcbDone=true;for(const m of rcbLive())up(m,2);ck.loy=(ck.loy||0)+1;radio('pilot','pilot.rcb_done',{name:mercName(ck)});return'done'}return'dinner'}
function rcbSell(){if(!CAR||!CAR.rcbDone||CAR.rcbSold)return false;CAR.rcbSold=true;CAR.cr=(CAR.cr||0)+10;const ck=rcbCook();if(ck)ck.mood=clamp((ck.mood||0)+2,0,100);return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rcbD===CAR.day)return;if(CAR.rcbD!==undefined&&rcbReady())rcbDinner();CAR.rcbD=CAR.day}}
function rcbHTML(){if(!CAR||!rcbCook())return'';const n=(CAR.rcbIds||[]).length;if(!CAR.rcbDone)return n?'<div class="stat">'+th('rcb.prog',{n:nf(n)})+'</div>':'';
  return'<div class="stat">'+th('rcb.done')+(CAR.rcbSold?'':' '+B(th('rcb.sell'),()=>{rcbSell();renderUI()},{k:'rcbsell'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+rcbHTML()}
