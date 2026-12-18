// Round 618: the sourdough starter. Someone brings back a jar of starter from town, and one of the crew becomes its keeper (a cook if there is one, then the pious, then the cheeriest). It has to be fed every day. A keeper who is hurt or away can't feed it, though a cook will step in, and anyone can forget now and then, a joker more than most. Three hungry days and it dies, and the keeper takes it hard. Once it is a few days old and the oven is built, it makes a sour loaf every third day from one load of flour, which everyone enjoys. Keep it alive for a whole year and the keeper is very proud.
function sdoLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function sdoPick(){const ok=sdoLive();return ok.find(m=>m.quirk==='cook')||ok.find(m=>m.quirk==='pious')||ok.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function sdoBuy(){if(!CAR||CAR.sdo)return false;const k=sdoPick();if(!k)return false;if(!canPay(1)){toast(t('sdo.broke'),'bad');return false}CAR.cr-=1;CAR.sdo={k:k.id,age:0,hungry:0,born:CAR.day||0};return true}
function sdoDay(roll){const S=CAR&&CAR.sdo;if(!S)return'none';const d=CAR.day||0;const ok=sdoLive();if(!(CAR.crew||[]).some(m=>m.id===S.k&&m.st!=='dead')){const n=sdoPick();if(n)S.k=n.id}const k=ok.find(m=>m.id===S.k);
  const r=roll==null?Math.random():roll;let feeder=k&&r>=(k.quirk==='joker'?.3:.1)?k:null;if(!feeder)feeder=ok.find(m=>m.quirk==='cook'&&m!==k)||null;
  if(!feeder){S.hungry++;if(S.hungry>=3){const keeper=(CAR.crew||[]).find(m=>m.id===S.k);if(keeper&&keeper.st!=='dead'){keeper.mood=clamp((keeper.mood||0)-3,0,100);keeper.hist&&keeper.hist.push({d,k:'hist.sdo_died'});radio('m:'+mercName(keeper),'sdo.died',{})}
      CAR.sdo=null;CAR.sdoDead=(CAR.sdoDead||0)+1;return'died'}return'hungry'}
  S.hungry=0;S.age++;let out='fed';
  if(S.age>=5&&CAR.ovn&&(CAR.ovnF||0)>=1&&d%3===0){CAR.ovnF--;for(const m of ok)m.mood=clamp((m.mood||0)+1,0,100);S.loaves=(S.loaves||0)+1;out='loaf'}
  if(S.age>=60&&!S.year){S.year=1;const keeper=ok.find(m=>m.id===S.k);if(keeper){keeper.mood=clamp((keeper.mood||0)+3,0,100);keeper.hist&&keeper.hist.push({d,k:'hist.sdo_year'});radio('m:'+mercName(keeper),'sdo.year',{})}out='year'}
  return out}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.sdoD===CAR.day)return;if(CAR.sdoD!==undefined)sdoDay();CAR.sdoD=CAR.day}}
function sdoHTML(){if(!CAR||!sdoLive().length)return'';const S=CAR.sdo;
  if(!S)return'<div class="stat">'+th(CAR.sdoDead?'sdo.again':'sdo.title')+' '+B(th('sdo.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{sdoBuy();renderUI()},{k:'sdobuy'})+'</div>';
  const k=(CAR.crew||[]).find(m=>m.id===S.k);return'<div class="stat">'+(k?th('sdo.have',{count:S.age,name:mercName(k)}):'')+(S.hungry?' '+th('sdo.hungry'):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+sdoHTML()}
