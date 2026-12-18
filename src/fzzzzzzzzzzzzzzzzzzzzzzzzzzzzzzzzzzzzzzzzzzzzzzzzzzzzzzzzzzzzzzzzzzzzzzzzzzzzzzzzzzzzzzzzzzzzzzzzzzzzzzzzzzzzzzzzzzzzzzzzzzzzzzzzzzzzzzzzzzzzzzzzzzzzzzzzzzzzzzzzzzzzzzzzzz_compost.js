// Round 593: a compost heap behind the garden. Kitchen scraps go on it every day, a little more when there is a tough crew member to turn it, plus burnt and spare bread from the oven and stalks from every harvest. Every ten loads make a barrow of compost, up to three. The next vegetable patch planted with compost starts three days ahead. In summer a full heap draws flies, and the cook complains.
function cmpLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function cmpBuild(){if(!CAR||CAR.cmp)return false;if(!canPay(1)){toast(t('cmp.broke'),'bad');return false}CAR.cr-=1;CAR.cmp={s:0,ready:0,used:0};return true}
function cmpAdd(n){const H=CAR&&CAR.cmp;if(!H)return 0;H.s+=n;let made=0;while(H.s>=10&&H.ready<3){H.s-=10;H.ready++;made++}if(H.ready>=3)H.s=Math.min(H.s,9);return made}
function cmpDay(roll){const H=CAR&&CAR.cmp;if(!H||!cmpLive().length)return'none';const tough=cmpLive().some(m=>m.st==='ok'&&m.trait==='tough');
  if(cmpAdd(1+(tough?1:0))){radio('ops','cmp.ready',{});return'ready'}const r=roll==null?Math.random():roll;
  if(seasonOf()==='summer'&&H.s>=8&&r<.2){const c=cmpLive().find(m=>m.quirk==='cook');if(c){c.mood=clamp((c.mood||0)-1,0,100);radio('m:'+mercName(c),'cmp.flies',{})}return'flies'}return'rot'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.cmpD===CAR.day)return;if(CAR.cmpD!==undefined)cmpDay();CAR.cmpD=CAR.day}}
{const base=ovnDay;ovnDay=function(roll){const res=base(roll);if(CAR&&CAR.cmp){if(res==='burnt')cmpAdd(2);else if(res==='bread'||res==='sold')cmpAdd(1)}return res}}
{const base=gdnHarvest;gdnHarvest=function(){const res=base();if(CAR&&CAR.cmp)cmpAdd(3);return res}}
{const base=gdnPlant;gdnPlant=function(){const res=base();const H=CAR&&CAR.cmp;if(res===''&&H&&H.ready>0&&CAR.gdn){H.ready--;H.used++;CAR.gdn.g=3;radio('ops','cmp.used',{})}return res}}
function cmpHTML(){if(!CAR||!cmpLive().length)return'';const H=CAR.cmp;if(!H)return'<div class="stat">'+th('cmp.title')+' '+B(th('cmp.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{cmpBuild();renderUI()},{k:'cmpbuy'})+'</div>';
  return'<div class="stat">'+th('cmp.have',{count:H.ready})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+cmpHTML()}
