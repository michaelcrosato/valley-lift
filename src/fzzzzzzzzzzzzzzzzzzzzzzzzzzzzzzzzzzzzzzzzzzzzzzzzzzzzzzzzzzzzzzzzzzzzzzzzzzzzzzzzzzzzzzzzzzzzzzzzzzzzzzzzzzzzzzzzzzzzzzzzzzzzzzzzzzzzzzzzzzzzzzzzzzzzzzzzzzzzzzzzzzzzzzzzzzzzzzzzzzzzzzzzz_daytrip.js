// Round 608: crew day trips. Every ten days or so you can stand the crew down and take them somewhere for the day: the lake, the hills, the hot springs or the town fair. Each place suits different people. Fishers and romantics love the lake, runners and loners the hills, the homesick and the old hands the hot springs (where the hurt can come along and soak), and jokers, gamblers and cooks the fair. A loner would rather stay home unless it's the hills.
const DTR={lake:{like:m=>m.hby==='fish'||m.quirk==='romantic'},hills:{like:m=>m.hby==='run'||m.trait==='swift'||m.quirk==='loner'},springs:{like:m=>m.quirk==='homesick'||m.quirk==='veteran'},fair:{like:m=>m.quirk==='joker'||m.quirk==='gambler'||m.quirk==='cook'}};
const DTR_COST=3,DTR_GAP=10;
function dtrLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function dtrReady(){return!!CAR&&(CAR.dtrLast===undefined||(CAR.day||0)-CAR.dtrLast>=DTR_GAP)}
function dtrGo(k){const D=DTR[k];if(!CAR||!D||!dtrReady())return null;const go=dtrLive().filter(m=>m.st==='ok'||(k==='springs'&&m.st==='hurt'));if(!go.length)return null;
  if(!canPay(DTR_COST)){toast(t('dtr.broke'),'bad');return null}CAR.cr-=DTR_COST;CAR.dtrLast=CAR.day||0;CAR.dtrN=(CAR.dtrN||0)+1;let fans=0;
  for(const m of go){let v=2;if(D.like(m)){v+=2;fans++}if(m.quirk==='loner'&&k!=='hills')v-=3;m.mood=clamp((m.mood||0)+v,0,100);if(k==='springs'&&m.st==='hurt')m.hp=Math.min(99,(m.hp||0)+10)}
  bond(go,1);toast(t('dtr.went_'+k,{count:go.length}),'good');return{went:go.length,fans}}
function dtrHTML(){if(!CAR||!dtrLive().length)return'';if(!dtrReady())return'<div class="stat">'+th('dtr.wait',{count:DTR_GAP-((CAR.day||0)-CAR.dtrLast)})+'</div>';
  let h='<div class="stat">'+th('dtr.title')+' ';for(const k of Object.keys(DTR))h+=B(th('dtr.go_'+k)+' '+t('ui.cr',{cr:nf(DTR_COST)}),()=>{dtrGo(k);renderUI()},{k:'dtr'+k})+' ';return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+dtrHTML()}
