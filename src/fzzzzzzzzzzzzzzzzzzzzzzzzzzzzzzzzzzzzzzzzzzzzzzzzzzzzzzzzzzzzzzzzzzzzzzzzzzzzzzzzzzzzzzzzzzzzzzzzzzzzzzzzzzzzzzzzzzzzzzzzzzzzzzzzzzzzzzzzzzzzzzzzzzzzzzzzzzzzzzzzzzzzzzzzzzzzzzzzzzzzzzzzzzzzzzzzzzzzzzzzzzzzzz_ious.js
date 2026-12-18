// Round 629: IOUs. Now and then someone runs short (a gambler after a bad night at cards, a romantic buying a present) and asks a crewmate for a loan. The one who likes them most will lend, unless that one is greedy and not a close friend. Ten days later the debt comes due. Paying back on time brings them closer; not paying sours the lender badly. A gambler is the worst at paying back and the tough are the best. You can cover a debt yourself before it goes bad. Nobody willing to lend is its own small sting.
function iouLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function iouOpen(){return(CAR&&CAR.crew||[]).filter(m=>m.iou&&m.st!=='dead')}
function iouAsk(rolls){const ok=iouLive();if(ok.length<2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const b=ok.find(m=>!m.iou&&(m.quirk==='gambler'||m.quirk==='romantic')&&R()<.3);if(!b)return'none';
  const l=ok.filter(m=>m!==b&&(m.rel[b.id]||0)>=10&&!(m.trait==='greedy'&&(m.rel[b.id]||0)<40)).sort((x,y)=>(y.rel[b.id]||0)-(x.rel[b.id]||0))[0];
  if(!l){b.mood=clamp((b.mood||0)-1,0,100);return'nobody'}b.iou={to:l.id,due:(CAR.day||0)+10};return b}
function iouSettle(b,paid){const l=(CAR.crew||[]).find(m=>m.id===b.iou.to);b.iou=null;if(!l||l.st==='dead')return'gone';
  if(paid){l.rel[b.id]=clamp((l.rel[b.id]||0)+2,-100,100);l.mood=clamp((l.mood||0)+1,0,100);b.mood=clamp((b.mood||0)+1,0,100);return'paid'}
  l.rel[b.id]=clamp((l.rel[b.id]||0)-5,-100,100);l.mood=clamp((l.mood||0)-1,0,100);radio('m:'+mercName(l),'iou.stiffed',{});return'stiffed'}
function iouCover(b){if(!CAR||!b||!b.iou)return false;if(!canPay(2)){toast(t('iou.broke'),'bad');return false}CAR.cr-=2;iouSettle(b,true);return true}
function iouDay(rolls){if(!CAR)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const out=[];
  for(const b of iouOpen())if((CAR.day||0)>=b.iou.due){const p=b.quirk==='gambler'?.5:b.trait==='tough'?.85:.7;out.push(iouSettle(b,R()<p))}
  if((CAR.day||0)%5===0)out.push(iouAsk([R()]));return out}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.iouD===CAR.day)return;if(CAR.iouD!==undefined)iouDay();CAR.iouD=CAR.day}}
function iouHTML(){if(!CAR)return'';const open=iouOpen();if(!open.length)return'';let h='';
  for(const b of open){const l=(CAR.crew||[]).find(m=>m.id===b.iou.to);if(!l)continue;
    h+='<div class="stat">'+th('iou.owes',{name:mercName(b),lender:mercName(l),count:Math.max(0,b.iou.due-(CAR.day||0))})+' '+B(th('iou.cover')+' '+t('ui.cr',{cr:nf(2)}),()=>{iouCover(b);renderUI()},{k:'iou'+b.id})+'</div>'}
  return h}
{const cr=TAB.crew;TAB.crew=()=>cr()+iouHTML()}
