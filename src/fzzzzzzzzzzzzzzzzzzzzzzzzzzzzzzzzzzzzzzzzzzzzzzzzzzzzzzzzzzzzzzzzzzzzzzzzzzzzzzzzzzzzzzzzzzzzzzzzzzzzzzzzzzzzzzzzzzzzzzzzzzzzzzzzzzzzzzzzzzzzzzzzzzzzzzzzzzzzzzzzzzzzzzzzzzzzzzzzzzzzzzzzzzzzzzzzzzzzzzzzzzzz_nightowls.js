// Round 627: early risers and night owls. The swift, the old hands and the pious are up at dawn; the jokers, gamblers, romantics and storytellers stay up late. Sharing one bunkroom, the owls crash in after midnight and the larks clatter about before sunrise, so every other day some of them lose sleep and one pair falls out over it. Putting up a partition to split the bunkroom ends the trouble, and each side gets on a little better among themselves.
const OWL_LARK=m=>m.trait==='swift'||m.quirk==='veteran'||m.quirk==='pious',OWL_OWL=m=>!OWL_LARK(m)&&(m.quirk==='joker'||m.quirk==='gambler'||m.quirk==='romantic'||m.quirk==='storyteller');
function owlLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function owlBuy(){if(!CAR||CAR.owlWall)return false;if(!canPay(4)){toast(t('owl.broke'),'bad');return false}CAR.cr-=4;CAR.owlWall=1;return true}
function owlDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%2)return'none';const ok=owlLive(),L=ok.filter(OWL_LARK),O=ok.filter(OWL_OWL);if(!L.length||!O.length)return'none';
  let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  if(CAR.owlWall){if(d%14===0){bond(L,1);bond(O,1)}return'split'}
  let lost=0;for(const m of L.concat(O))if(R()<.3){m.mood=clamp((m.mood||0)-1,0,100);lost++}
  const l=L[Math.min(L.length-1,Math.floor(R()*L.length))],o=O[Math.min(O.length-1,Math.floor(R()*O.length))];
  l.rel[o.id]=clamp((l.rel[o.id]||0)-2,-100,100);o.rel[l.id]=clamp((o.rel[l.id]||0)-2,-100,100);
  CAR.owlN=(CAR.owlN||0)+1;if(CAR.owlN%5===1)radio('m:'+mercName(l),'owl.moan',{});return{lost,pair:[l,o]}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.owlD===CAR.day)return;if(CAR.owlD!==undefined)owlDay();CAR.owlD=CAR.day}}
function owlHTML(){if(!CAR)return'';const ok=owlLive(),nl=ok.filter(OWL_LARK).length,no=ok.filter(OWL_OWL).length;if(!nl||!no)return'';
  if(CAR.owlWall)return'<div class="stat">'+th('owl.split')+'</div>';
  return'<div class="stat">'+th('owl.title')+' '+B(th('owl.buy')+' '+t('ui.cr',{cr:nf(4)}),()=>{owlBuy();renderUI()},{k:'owlbuy'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+owlHTML()}
