// Round 583: a rain barrel. The barrel fills when it rains, from spring showers or from clouds the crew have seeded. Stored water saves the garden on a dry day, and in summer the crew rig a cold outdoor shower from it every few days, which everyone enjoys.
const RBR_CAP=10;
function rbrLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function rbrBuy(){if(!CAR||CAR.rbr)return false;if(!canPay(2)){toast(t('rbr.broke'),'bad');return false}CAR.cr-=2;CAR.rbr={w:0};return true}
function rbrDay(roll){if(!CAR||!CAR.rbr)return'none';const r=roll==null?Math.random():roll;const B0=CAR.rbr;let res='dry';
  if(CAR.rain&&(CAR.day||0)<=CAR.rain.until){B0.w=Math.min(RBR_CAP,B0.w+3);res='fill'}else if(seasonOf()==='spring'&&r<.2){B0.w=Math.min(RBR_CAP,B0.w+1);res='shower_rain'}
  if(seasonOf()==='summer'&&B0.w>=2&&(B0.sh===undefined||(CAR.day||0)-B0.sh>=3)){B0.sh=CAR.day||0;B0.w-=2;for(const m of rbrLive())m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.rbr_shower',{});res='shower'}
  return res}
{const base=gdnDaily;gdnDaily=function(rDry,rGoat,rChase,rBird){const res=base(rDry,rGoat,rChase,rBird);if(res&&res.dry&&CAR.rbr&&CAR.rbr.w>=1&&CAR.gdn){CAR.rbr.w--;CAR.gdn.g++;CAR.rbrSaved=(CAR.rbrSaved||0)+1;return{g:CAR.gdn.g,watered:true}}return res}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rbrD===CAR.day)return;if(CAR.rbrD!==undefined)rbrDay();CAR.rbrD=CAR.day}}
function rbrHTML(){if(!CAR||!rbrLive().length)return'';if(!CAR.rbr)return'<div class="stat">'+th('rbr.title')+' '+B(th('rbr.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{rbrBuy();renderUI()},{k:'rbrbuy'})+'</div>';
  return'<div class="stat">'+th('rbr.have',{count:CAR.rbr.w,total:RBR_CAP})+(CAR.rbrSaved?' '+th('rbr.saved',{count:CAR.rbrSaved}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+rbrHTML()}
