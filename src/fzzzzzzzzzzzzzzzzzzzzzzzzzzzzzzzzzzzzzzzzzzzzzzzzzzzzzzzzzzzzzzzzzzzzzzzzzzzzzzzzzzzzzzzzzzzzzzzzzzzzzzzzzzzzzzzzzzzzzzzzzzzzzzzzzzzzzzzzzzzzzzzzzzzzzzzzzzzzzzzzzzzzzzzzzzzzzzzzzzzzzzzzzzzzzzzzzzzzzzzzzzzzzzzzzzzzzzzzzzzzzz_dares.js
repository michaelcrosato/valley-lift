// Round 645: dares. Every fifth day a joker (or, failing that, a hothead) dares the crewmate they get on with best to do something daft. A hothead or gambler always takes the dare; a loner or veteran won't, which leaves the darer a bit sour; anyone else usually goes for it. Pulling it off (easier for the swift and the lucky) wins the crew's admiration; botching it is embarrassing and the darer has a laugh. You can ban dares in the barracks, which keeps everyone safe and bores the jokers.
function drxLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function drxUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function drxSet(on){if(!CAR)return;CAR.drxBan=on?1:undefined}
function drxDay(rolls){if(!CAR)return'none';if((CAR.day||0)%5!==2)return'none';const ok=drxLive();if(ok.length<2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const dr=ok.find(m=>m.quirk==='joker')||ok.find(m=>m.quirk==='hothead');if(!dr)return'none';
  if(CAR.drxBan){for(const m of ok)if(m.quirk==='joker')drxUp(m,-1);return'banned'}
  let tg=null,tv=-101;for(const m of ok)if(m!==dr&&(dr.rel[m.id]||0)>tv){tv=dr.rel[m.id]||0;tg=m}
  const q=tg.quirk;const yes=(q==='hothead'||q==='gambler')?true:(q==='loner'||q==='veteran')?false:R()<.6;
  if(!yes){dr.rel[tg.id]=clamp((dr.rel[tg.id]||0)-1,-100,100);return{dr,tg,refused:true}}
  const p=(tg.trait==='swift'||tg.trait==='lucky')?.8:.6;
  if(R()<p){drxUp(tg,3);for(const m of ok)if(m!==tg)m.rel[tg.id]=clamp((m.rel[tg.id]||0)+1,-100,100);(tg.hist=tg.hist||[]).push({d:CAR.day||0,k:'hist.drx_win'});CAR.drxW=(CAR.drxW||0)+1;return{dr,tg,won:true}}
  drxUp(tg,-2);drxUp(dr,1);radio('m:'+mercName(tg),'drx.fail',{name:mercName(dr)});return{dr,tg,won:false}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.drxD===CAR.day)return;if(CAR.drxD!==undefined)drxDay();CAR.drxD=CAR.day}}
function drxHTML(){if(!CAR)return'';const ok=drxLive();if(!ok.some(m=>m.quirk==='joker'||m.quirk==='hothead'))return'';let h='<div class="stat">';
  if(CAR.drxBan)h+=th('drx.banned')+' '+B(th('drx.allow'),()=>{drxSet(false);renderUI()},{k:'drxA'});
  else h+=th('drx.count',{count:CAR.drxW||0})+' '+B(th('drx.ban'),()=>{drxSet(true);renderUI()},{k:'drxB'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+drxHTML()}
