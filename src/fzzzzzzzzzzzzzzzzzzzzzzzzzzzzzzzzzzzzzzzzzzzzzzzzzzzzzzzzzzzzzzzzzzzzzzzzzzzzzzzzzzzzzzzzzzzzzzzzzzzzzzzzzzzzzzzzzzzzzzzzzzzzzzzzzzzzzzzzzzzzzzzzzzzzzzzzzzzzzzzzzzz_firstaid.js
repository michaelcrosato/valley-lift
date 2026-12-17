// Round 586: a first-aid kit and crew trained to use it. Once a day each trained crew member who is fit looks after one hurt crewmate, the worst first, using one dressing from the kit. A pious medic adds a kind word, a hothead can be rough about it, and treating someone builds a bond. When the dressings run out, nobody gets patched until the kit is restocked.
function fakLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function fakKit(){if(!CAR||CAR.fakKit)return false;if(!canPay(2)){toast(t('fak.broke'),'bad');return false}CAR.cr-=2;CAR.fakKit=1;CAR.fakSup=6;return true}
function fakStock(){if(!CAR||!CAR.fakKit||(CAR.fakSup||0)>=12)return false;if(!canPay(1)){toast(t('fak.broke'),'bad');return false}CAR.cr-=1;CAR.fakSup=Math.min(12,(CAR.fakSup||0)+6);return true}
function fakPick(){const rank=m=>(m.trait==='sharp'?3:0)+(m.quirk==='veteran'?2:0)+(m.quirk==='pious'?1:0);
  return fakLive().filter(m=>!m.fa&&m.st==='ok').sort((a,b)=>rank(b)-rank(a)||(b.mood||0)-(a.mood||0))[0]||null}
function fakTrain(m){if(!CAR||!CAR.fakKit||!m||m.fa)return false;if(!canPay(2)){toast(t('fak.broke'),'bad');return false}CAR.cr-=2;m.fa=1;m.hist&&m.hist.push({d:CAR.day,k:'hist.first_aid'});radio('m:'+mercName(m),'fak.learned',{});return true}
function fakDay(roll){if(!CAR||!CAR.fakKit)return 0;const r=roll==null?Math.random():roll;
  const hurt=fakLive().filter(m=>m.st==='hurt').sort((a,b)=>(a.hp||0)-(b.hp||0));if(!hurt.length)return 0;
  const aid=fakLive().filter(m=>m.fa&&m.st==='ok');let n=0;
  for(const p of hurt){const h=aid.shift();if(!h)break;if((CAR.fakSup||0)<1){if(CAR.fakEmpty!==CAR.day){CAR.fakEmpty=CAR.day;radio('m:'+mercName(h),'fak.empty',{})}break}
    CAR.fakSup--;p.hp=Math.min(99,(p.hp||0)+10);bond([h,p],2);n++;
    if(h.quirk==='pious')p.mood=clamp((p.mood||0)+2,0,100);
    if(h.quirk==='hothead'&&r<.25){p.mood=clamp((p.mood||0)-2,0,100);radio('m:'+mercName(p),'fak.rough',{name:mercName(h)})}}
  CAR.fakN=(CAR.fakN||0)+n;return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.fakD===CAR.day)return;if(CAR.fakD!==undefined)fakDay();CAR.fakD=CAR.day}}
function fakHTML(){if(!CAR||!fakLive().length)return'';if(!CAR.fakKit)return'<div class="stat">'+th('fak.title')+' '+B(th('fak.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{fakKit();renderUI()},{k:'fakkit'})+'</div>';
  const tr=fakLive().filter(m=>m.fa).length,c=fakPick();let h='<div class="stat">'+th('fak.have',{count:CAR.fakSup||0})+' '+th('fak.trained',{count:tr});
  if((CAR.fakSup||0)<12)h+=' '+B(th('fak.stock')+' '+t('ui.cr',{cr:nf(1)}),()=>{fakStock();renderUI()},{k:'fakstock'});
  if(c)h+=' '+B(th('fak.train',{name:mercName(c)})+' '+t('ui.cr',{cr:nf(2)}),()=>{fakTrain(fakPick());renderUI()},{k:'faktrain'});
  if(CAR.fakN)h+=' '+th('fak.count',{count:CAR.fakN});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+fakHTML()}
