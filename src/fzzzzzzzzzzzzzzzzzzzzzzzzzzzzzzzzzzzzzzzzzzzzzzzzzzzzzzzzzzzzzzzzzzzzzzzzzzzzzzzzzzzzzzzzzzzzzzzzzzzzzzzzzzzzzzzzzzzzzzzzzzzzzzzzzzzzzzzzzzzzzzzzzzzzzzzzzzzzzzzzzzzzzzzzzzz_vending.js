// Round 594: a snack machine in the hangar. It holds up to twenty snacks, bought in town by the box. Each day crew in a low mood buy one, and a cook never does. Every five sold pay back a credit. Now and then it jams: a tough or hotheaded crew member kicks it back to life (a hothead enjoys that), otherwise it stays jammed until someone pays to fix it.
function vndLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function vndBuy(){if(!CAR||CAR.vnd)return false;if(!canPay(4)){toast(t('vnd.broke'),'bad');return false}CAR.cr-=4;CAR.vnd={s:10,sold:0,jam:0};return true}
function vndStock(){const V=CAR&&CAR.vnd;if(!V||V.s>=20)return false;if(!canPay(1)){toast(t('vnd.broke'),'bad');return false}CAR.cr-=1;V.s=Math.min(20,V.s+10);return true}
function vndFix(){const V=CAR&&CAR.vnd;if(!V||!V.jam)return false;if(!canPay(1)){toast(t('vnd.broke'),'bad');return false}CAR.cr-=1;V.jam=0;return true}
function vndDay(roll){const V=CAR&&CAR.vnd;if(!V||!vndLive().length)return'none';const r=roll==null?Math.random():roll;
  if(!V.jam&&r<.05){const k=vndLive().find(m=>m.st==='ok'&&(m.trait==='tough'||m.quirk==='hothead'));
    if(k){if(k.quirk==='hothead')k.mood=clamp((k.mood||0)+1,0,100);radio('m:'+mercName(k),'vnd.kick',{});}else{V.jam=1;radio('ops','vnd.jammed',{});return'jam'}}
  if(V.jam)return'jam';const B_=vndLive().filter(m=>m.st!=='hurt'&&m.quirk!=='cook'&&(m.mood||0)<45);let n=0;
  for(const m of B_){if(V.s<1){radio('ops','vnd.empty',{});break}V.s--;V.sold++;n++;m.mood=clamp((m.mood||0)+1,0,100);if(V.sold%5===0)CAR.cr+=1}
  return n?'sold':'quiet'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.vndD===CAR.day)return;if(CAR.vndD!==undefined)vndDay();CAR.vndD=CAR.day}}
function vndHTML(){if(!CAR||!vndLive().length)return'';const V=CAR.vnd;if(!V)return'<div class="stat">'+th('vnd.title')+' '+B(th('vnd.buy')+' '+t('ui.cr',{cr:nf(4)}),()=>{vndBuy();renderUI()},{k:'vndbuy'})+'</div>';
  let h='<div class="stat">'+th('vnd.have',{count:V.s});if(V.s<20)h+=' '+B(th('vnd.stock')+' '+t('ui.cr',{cr:nf(1)}),()=>{vndStock();renderUI()},{k:'vndstock'});
  if(V.jam)h+=' '+th('vnd.isjam')+' '+B(th('vnd.fix')+' '+t('ui.cr',{cr:nf(1)}),()=>{vndFix();renderUI()},{k:'vndfix'});if(V.sold)h+=' '+th('vnd.sold',{count:V.sold});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+vndHTML()}
