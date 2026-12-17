// Round 587: a clay bread oven behind the hut. Every other day someone bakes if there is flour: a cook first, then someone pious, then whoever is in the best mood. Fresh bread lifts everyone, homesick crew most, and more so in winter when the oven also warms the hut. A hothead rushes it and burns the loaves more often. Every fifth good bake leaves spare loaves to sell in town.
function ovnLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function ovnBuild(){if(!CAR||CAR.ovn)return false;if(!canPay(3)){toast(t('ovn.broke'),'bad');return false}CAR.cr-=3;CAR.ovn=1;CAR.ovnF=4;return true}
function ovnFlour(){if(!CAR||!CAR.ovn||(CAR.ovnF||0)>=8)return false;if(!canPay(1)){toast(t('ovn.broke'),'bad');return false}CAR.cr-=1;CAR.ovnF=Math.min(8,(CAR.ovnF||0)+4);return true}
function ovnBaker(){const ok=ovnLive().filter(m=>m.st==='ok');return ok.find(m=>m.quirk==='cook')||ok.find(m=>m.quirk==='pious')||ok.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function ovnDay(roll){if(!CAR||!CAR.ovn)return'none';if(CAR.ovnLast!==undefined&&(CAR.day||0)-CAR.ovnLast<2)return'none';const b=ovnBaker();if(!b)return'none';
  if((CAR.ovnF||0)<1){if(CAR.ovnOut!==CAR.day){CAR.ovnOut=CAR.day;radio('m:'+mercName(b),'ovn.noflour',{})}return'flour'}
  CAR.ovnLast=CAR.day||0;CAR.ovnF--;const r=roll==null?Math.random():roll;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  const burn=b.quirk==='cook'?.05:b.quirk==='hothead'?.3:.15;
  if(r<burn){up(b,-1);radio('m:'+mercName(b),'ovn.burnt',{});CAR.ovnBurnt=(CAR.ovnBurnt||0)+1;return'burnt'}
  const w=seasonOf()==='winter'?1:0;for(const m of ovnLive())up(m,1+w+(m.quirk==='homesick'?1:0));
  CAR.ovnN=(CAR.ovnN||0)+1;if(CAR.ovnN%5===0){CAR.cr+=3;radio('m:'+mercName(b),'ovn.sold',{cr:3});return'sold'}
  radio('m:'+mercName(b),w?'ovn.warm':'ovn.bread',{});return'bread'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ovnD===CAR.day)return;if(CAR.ovnD!==undefined)ovnDay();CAR.ovnD=CAR.day}}
function ovnHTML(){if(!CAR||!ovnLive().length)return'';if(!CAR.ovn)return'<div class="stat">'+th('ovn.title')+' '+B(th('ovn.build')+' '+t('ui.cr',{cr:nf(3)}),()=>{ovnBuild();renderUI()},{k:'ovnbuild'})+'</div>';
  let h='<div class="stat">'+th('ovn.have',{count:CAR.ovnF||0});if((CAR.ovnF||0)<8)h+=' '+B(th('ovn.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{ovnFlour();renderUI()},{k:'ovnflour'});
  if(CAR.ovnN)h+=' '+th('ovn.count',{count:CAR.ovnN});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ovnHTML()}
