// Round 573: a model helicopter kit. One crew member takes on a scale model of the camp's helicopter and works on it every couple of evenings. Sharp and veteran builders work faster, and the pilot can lend a hand. A hothead nearby might knock it off the table. Once it's finished it sits in the mess, and the crew like to look at it.
function mdlLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
const MDL_N=20;
function mdlPick(){const L=mdlLive();return L.find(m=>m.trait==='sharp')||L.find(m=>m.quirk==='veteran')||L.find(m=>m.quirk!=='hothead')||L[0]||null}
function mdlBuilder(){if(!CAR||!CAR.mdlKit)return null;let b=mdlLive().find(m=>m.id===CAR.mdlId);if(!b&&!CAR.mdlDone){b=mdlPick();CAR.mdlId=b?b.id:null}return b||null}
function mdlBuy(){if(!CAR||CAR.mdlKit)return false;if(!canPay(5)){toast(t('mdl.broke'),'bad');return false}CAR.cr-=5;CAR.mdlKit=true;CAR.mdlP=0;CAR.mdlDone=false;CAR.mdlId=null;mdlBuilder();return true}
function mdlSession(roll){if(!CAR||!CAR.mdlKit||CAR.mdlDone)return'none';if(CAR.mdlLast!==undefined&&(CAR.day||0)-CAR.mdlLast<2)return'none';const b=mdlBuilder();if(!b)return'none';CAR.mdlLast=CAR.day||0;
  const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const r=roll==null?Math.random():roll;const hot=mdlLive().find(m=>m!==b&&m.quirk==='hothead');
  if(hot&&r<.1){CAR.mdlP=Math.max(0,(CAR.mdlP||0)-2);up(b,-2);up(hot,-1);radio('m:'+mercName(b),'mdl.knocked',{});return'knocked'}
  CAR.mdlP=(CAR.mdlP||0)+1+(b.trait==='sharp'?1:0)+(b.quirk==='veteran'?1:0);up(b,1);return mdlCheck()||'work'}
function mdlCheck(){if(CAR.mdlDone||(CAR.mdlP||0)<MDL_N)return null;CAR.mdlDone=true;CAR.mdlShowD=CAR.day||0;const b=mdlBuilder();
  for(const m of mdlLive())m.mood=clamp((m.mood||0)+2,0,100);if(b){b.mood=clamp((b.mood||0)+3,0,100);b.loy=(b.loy||0)+1;radio('m:'+mercName(b),'mdl.done',{})}return'done'}
function mdlHelp(){if(!CAR||!CAR.mdlKit||CAR.mdlDone||CAR.mdlHD===CAR.day)return false;const b=mdlBuilder();if(!b)return false;CAR.mdlHD=CAR.day;CAR.mdlP=(CAR.mdlP||0)+1;b.mood=clamp((b.mood||0)+1,0,100);mdlCheck();return true}
function mdlShow(){if(!CAR||!CAR.mdlDone||(CAR.day||0)-(CAR.mdlShowD||0)<7)return 0;CAR.mdlShowD=CAR.day||0;let n=0;for(const m of mdlLive())if(m.quirk==='romantic'||m.quirk==='storyteller'||m.quirk==='homesick'){m.mood=clamp((m.mood||0)+1,0,100);n++}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mdlD===CAR.day)return;if(CAR.mdlD!==undefined){mdlSession();mdlShow()}CAR.mdlD=CAR.day}}
function mdlHTML(){if(!CAR)return'';if(!CAR.mdlKit)return'<div class="stat">'+th('mdl.title')+' '+B(th('mdl.buy')+' '+t('ui.cr',{cr:nf(5)}),()=>{mdlBuy();renderUI()},{k:'mdlbuy'})+'</div>';
  if(CAR.mdlDone)return'<div class="stat">'+th('mdl.shelf')+'</div>';const b=mdlBuilder();if(!b)return'';
  return'<div class="stat">'+th('mdl.prog',{name:mercName(b),count:CAR.mdlP||0,total:MDL_N})+(CAR.mdlHD===CAR.day?'':' '+B(th('mdl.help'),()=>{mdlHelp();renderUI()},{k:'mdlhelp'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mdlHTML()}
