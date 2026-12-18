// Round 603: the pickle shelf. In summer and autumn, a spare vegetable from the garden can be put up in jars every three days (a cook does it, then a pious or homesick crew member, then whoever is in the best mood). Without a cook a batch sometimes spoils. Through the winter the crew open a jar every other day, and the taste of summer cheers everyone, a homesick crew member most.
function pklLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function pklBuy(){if(!CAR||CAR.pkl)return false;if(!canPay(2)){toast(t('pkl.broke'),'bad');return false}CAR.cr-=2;CAR.pkl={j:0,made:0,ate:0};return true}
function pklCook(){const ok=pklLive().filter(m=>m.st==='ok');return ok.find(m=>m.quirk==='cook')||ok.find(m=>m.quirk==='pious')||ok.find(m=>m.quirk==='homesick')||ok.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function pklDay(roll){const P=CAR&&CAR.pkl;if(!P)return'none';const s=seasonOf();
  if(s==='winter'){if(P.e!==undefined&&(CAR.day||0)-P.e<2)return'none';if(P.j<=0)return'none';P.e=CAR.day||0;P.j--;P.ate++;
    for(const m of pklLive())if(m.st!=='leave')m.mood=clamp((m.mood||0)+1+(m.quirk==='homesick'?1:0),0,100);return'ate'}
  if(s!=='summer'&&s!=='autumn')return'none';if(P.last!==undefined&&(CAR.day||0)-P.last<3)return'none';if(!(CAR.gdnSpare>0)||P.j>=12)return'none';
  const c=pklCook();if(!c)return'none';P.last=CAR.day||0;CAR.gdnSpare--;const r=roll==null?Math.random():roll;
  if(c.quirk!=='cook'&&r<.15){radio('m:'+mercName(c),'pkl.spoil',{});return'spoil'}
  const n=Math.min(3,12-P.j);P.j+=n;P.made+=n;c.mood=clamp((c.mood||0)+1,0,100);radio('m:'+mercName(c),'pkl.jarred',{count:n});return'jarred'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.pklD===CAR.day)return;if(CAR.pklD!==undefined)pklDay();CAR.pklD=CAR.day}}
function pklHTML(){if(!CAR||!pklLive().length)return'';const P=CAR.pkl;
  if(!P)return'<div class="stat">'+th('pkl.title')+' '+B(th('pkl.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{pklBuy();renderUI()},{k:'pklbuy'})+'</div>';
  return'<div class="stat">'+th('pkl.have',{count:P.j})+' '+th('pkl.ate',{count:P.ate})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+pklHTML()}
