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
// Round 574: what happens after the model is finished. The builder can give it to a crewmate as a gift, sell it to a collector in town, or start another kit. Each finished kit makes the builder quicker on the next one, and the shelf in the mess fills up.
function mdlGiftTo(){const b=mdlBuilder();const L=mdlLive().filter(m=>m!==b);return L.find(m=>m.quirk==='homesick')||L.slice().sort((x,y)=>(x.mood||0)-(y.mood||0))[0]||null}
function mdlGive(){if(!CAR||!CAR.mdlDone||CAR.mdlGone)return null;const m=mdlGiftTo();if(!m)return null;const b=mdlBuilder();CAR.mdlGone=true;
  m.mood=clamp((m.mood||0)+4,0,100);m.loy=(m.loy||0)+2;if(b)b.mood=clamp((b.mood||0)+1,0,100);radio('m:'+mercName(m),'mdl.gift',{});return m}
function mdlSell(){if(!CAR||!CAR.mdlDone||CAR.mdlGone)return false;CAR.mdlGone=true;CAR.cr=(CAR.cr||0)+8;const b=mdlBuilder();if(b){b.mood=clamp((b.mood||0)-2,0,100);radio('m:'+mercName(b),'mdl.sold',{})}return true}
function mdlNext(){if(!CAR||!CAR.mdlDone)return false;if(!canPay(5)){toast(t('mdl.broke'),'bad');return false}CAR.cr-=5;if(!CAR.mdlGone)CAR.mdlShelf=(CAR.mdlShelf||0)+1;
  CAR.mdlBuilt=(CAR.mdlBuilt||0)+1;CAR.mdlDone=false;CAR.mdlGone=false;CAR.mdlP=0;return true}
{const base=mdlSession;mdlSession=function(roll){const r=base(roll);if(r==='work'&&CAR.mdlBuilt){CAR.mdlP+=Math.min(2,CAR.mdlBuilt);return mdlCheck()||'work'}return r}}
mdlShow=function(){if(!CAR)return 0;const shelf=(CAR.mdlShelf||0)+(CAR.mdlDone&&!CAR.mdlGone?1:0);if(!shelf||(CAR.day||0)-(CAR.mdlShowD||0)<7)return 0;CAR.mdlShowD=CAR.day||0;let n=0;
  for(const m of mdlLive())if(m.quirk==='romantic'||m.quirk==='storyteller'||m.quirk==='homesick'){m.mood=clamp((m.mood||0)+(shelf>=3?2:1),0,100);n++}return n};
{const base=mdlHTML;mdlHTML=function(){if(!CAR||!CAR.mdlKit)return base();const sh=CAR.mdlShelf?' '+th('mdl.shelfn',{count:CAR.mdlShelf}):'';
  if(!CAR.mdlDone)return base().replace(/<\/div>$/,sh+'</div>');
  const g=mdlGiftTo();const acts=CAR.mdlGone?'':(g?' '+B(th('mdl.give',{name:mercName(g)}),()=>{mdlGive();renderUI()},{k:'mdlgive'}):'')+' '+B(th('mdl.sell')+' '+t('ui.cr',{cr:nf(8)}),()=>{mdlSell();renderUI()},{k:'mdlsell'});
  return'<div class="stat">'+th(CAR.mdlGone?'mdl.gone':'mdl.shelf')+sh+acts+' '+B(th('mdl.next')+' '+t('ui.cr',{cr:nf(5)}),()=>{mdlNext();renderUI()},{k:'mdlnext'})+'</div>'}}
