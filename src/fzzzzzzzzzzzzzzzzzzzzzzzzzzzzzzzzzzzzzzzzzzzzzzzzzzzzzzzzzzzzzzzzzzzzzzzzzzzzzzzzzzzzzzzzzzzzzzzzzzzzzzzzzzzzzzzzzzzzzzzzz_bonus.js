// Month-end bonus: a little extra in the envelopes. Share it evenly and the stars grumble; reward the best and the rest notice.
const BON_EVERY=30,BON_EACH=3,BON_STAR=8,BON_LATE=10;
function bonLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function bonReady(){return!!(CAR&&bonLive().length>=2&&(CAR.bonDay===undefined||(CAR.day||0)-CAR.bonDay>=BON_EVERY))}
function bonStar(){const L=bonLive();let s=L[0];for(const m of L)if((m.lvl||1)>(s.lvl||1)||((m.lvl||1)===(s.lvl||1)&&(m.xp||0)>(s.xp||0)))s=m;return s}
function bonCost(how){return how==='even'?BON_EACH*bonLive().length:BON_STAR}
function bonPay(how){if(!bonReady())return'none';if(how!=='even'&&how!=='star')return'none';const c=bonCost(how);if((CAR.cr||0)<c)return'cash';CAR.cr-=c;const L=bonLive(),s=bonStar();
  if(how==='even'){for(const m of L)m.mood=clamp((m.mood||0)+2+((m.trait==='greedy'&&m===s)?-2:0),0,100);radio('pilot','pilot.bon_even',{})}
  else{for(const m of L){const d=m===s?5:(m.trait==='greedy'||m.quirk==='hothead'?-2:-1);m.mood=clamp((m.mood||0)+d,0,100)}s.loy=clamp((s.loy||0)+1,0,100);radio('m:'+mercName(s),'crew.bon_star',{})}
  if(how==='even'){CAR.bonEven=(CAR.bonEven||0)+1;if(CAR.bonEven%3===0){for(const m of L)m.loy=clamp((m.loy||0)+1,0,100);radio('pilot','pilot.bon_fair',{})}}else CAR.bonEven=0;
  if(how==='star'&&CAR.bonLast===s.id)for(const m of L)if(m!==s)m.mood=clamp((m.mood||0)-1,0,100);CAR.bonLast=how==='star'?s.id:null;
  CAR.bonDay=CAR.day||0;saveCareer&&saveCareer();return s.id}
function bonDaily(){if(!CAR||CAR.bonDay===undefined||bonLive().length<2)return 0;const d=CAR.day||0;if(d-CAR.bonDay<BON_EVERY+BON_LATE)return 0;let n=0;
  for(const m of bonLive())if(m.trait==='greedy'){m.mood=clamp((m.mood||0)-1,0,100);n++}CAR.bonEven=0;CAR.bonLast=null;CAR.bonDay=d-BON_EVERY;if(n)radio('m:'+mercName(bonLive().find(m=>m.trait==='greedy')),'crew.bon_skip',{});return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bonD===CAR.day)return;if(CAR.bonD!==undefined)bonDaily();CAR.bonD=CAR.day}}
function bonHTML(){if(!bonReady())return'';const s=bonStar();
  return'<div class="stat">'+th('bon.title')+' '+B(th('bon.even',{cost:t('ui.cr',{cr:nf(bonCost('even'))})}),()=>{if(bonPay('even')==='cash')toast(t('bon.err_cash'),'bad');renderUI()},{k:'bone'})+' '+
    B(th('bon.star',{name:mercName(s),cost:t('ui.cr',{cr:nf(BON_STAR)})}),()=>{if(bonPay('star')==='cash')toast(t('bon.err_cash'),'bad');renderUI()},{k:'bons'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+bonHTML()}
