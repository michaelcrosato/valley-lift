// Round 585: making peace. Besides talking to two feuding crew yourself or keeping them apart, you can now pay for a shared meal, which a cook outside the feud makes more likely to work, or ask a respected crewmate to step in. A pious, storyteller or veteran go-between who brokers peace earns everyone's respect; one who fails takes it to heart.
function fpoLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function fpoPair(F){return[crewById(F.a),crewById(F.b)]}
function fpoMediator(F){const L=fpoLive().filter(m=>m.id!==F.a&&m.id!==F.b);return L.find(m=>m.quirk==='pious')||L.find(m=>m.quirk==='storyteller')||L.find(m=>m.quirk==='veteran')||null}
function fpoEase(F,a,b,n){F.lvl--;bond([a,b],n);if(F.lvl<=0){a.mood=clamp(a.mood+3,0,100);b.mood=clamp(b.mood+3,0,100);return true}return false}
function fpoMeal(F,roll){if(!CAR||!F)return'none';const[a,b]=fpoPair(F);if(!a||!b)return'none';if(F.meal!==undefined&&CAR.day-F.meal<5)return'none';if(!canPay(2)){toast(t('fpo.broke'),'bad');return'broke'}CAR.cr-=2;F.meal=CAR.day;
  const ck=fpoLive().some(m=>m.quirk==='cook'&&m!==a&&m!==b);const r=roll==null?Math.random():roll;
  if(r<(ck?.6:.4)){if(fpoEase(F,a,b,10)){feudEnd(F,'meal',{a:mercName(a),b:mercName(b)});return'peace'}return'better'}
  a.mood=clamp(a.mood-1,0,100);b.mood=clamp(b.mood-1,0,100);return'sour'}
function fpoMediate(F,roll){if(!CAR||!F)return'none';const[a,b]=fpoPair(F);const m=fpoMediator(F);if(!a||!b||!m)return'none';if(F.med!==undefined&&CAR.day-F.med<3)return'none';F.med=CAR.day;
  const r=roll==null?Math.random():roll;if(r<.5){m.mood=clamp(m.mood+2,0,100);m.loy=(m.loy||0)+1;if(fpoEase(F,a,b,15)){feudEnd(F,'mediated',{a:mercName(a),b:mercName(b),name:mercName(m)});return'peace'}return'better'}
  m.mood=clamp(m.mood-1,0,100);return'failed'}
{const base=feudHTML;feudHTML=function(){const h=base();if(!h)return h;let x='';feuds().forEach((F,i)=>{const[a,b]=fpoPair(F);if(!a||!b)return;const m=fpoMediator(F);
    x+='<div class="row">'+th('fpo.line',{a:mercName(a),b:mercName(b)})+' '+B(th('fpo.meal')+' '+t('ui.cr',{cr:nf(2)}),()=>{fpoMeal(F);renderUI()},{k:'fpom'+i,off:F.meal!==undefined&&CAR.day-F.meal<5})+
      (m?' '+B(th('fpo.ask',{name:mercName(m)}),()=>{fpoMediate(F);renderUI()},{k:'fpoa'+i,off:F.med!==undefined&&CAR.day-F.med<3}):'')+'</div>'});return h+x}}
