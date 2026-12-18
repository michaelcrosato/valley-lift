// Round 640: old wounds. A crewmate who has been wounded twice or more feels it when the cold comes. Every third day of winter their old injuries ache and their mood dips, unless they're tough. A sauna at the base helps: then only those with three or more wounds still feel it. A set of hot water bottles goes to the worst-off few each time and spares them.
function owdLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function owdN(m){return(m.hist||[]).filter(h=>h&&h.k==='hist.wounded').length}
function owdBuy(){if(!CAR||CAR.owdB)return false;if(!canPay(1)){toast(t('owd.broke'),'bad');return false}CAR.cr-=1;CAR.owdB=3;return true}
function owdDay(){if(!CAR)return'none';const d=CAR.day||0;if(seasonOf(d)!=='winter'||d%3)return'none';const need=CAR.sau?3:2;
  const ach=owdLive().filter(m=>m.trait!=='tough'&&owdN(m)>=need).sort((a,b)=>owdN(b)-owdN(a)||(a.mood||0)-(b.mood||0));if(!ach.length)return'none';
  const spared=ach.slice(0,CAR.owdB||0);const sore=ach.filter(m=>!spared.includes(m));for(const m of sore)m.mood=clamp((m.mood||0)-1,0,100);
  if(sore.length)radio('m:'+mercName(sore[0]),'owd.ache',{});return{sore,spared}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.owdD===CAR.day)return;if(CAR.owdD!==undefined)owdDay();CAR.owdD=CAR.day}}
function owdHTML(){if(!CAR)return'';const n=owdLive().filter(m=>owdN(m)>=2).length;if(!n)return'';
  return'<div class="stat">'+th('owd.count',{count:n})+(CAR.owdB?'':' '+B(th('owd.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{owdBuy();renderUI()},{k:'owdB'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+owdHTML()}
