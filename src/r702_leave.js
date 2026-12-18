// Round 702: time off. A crewmate who is low can be given two days off for a small sum. They leave the base, so they can't fly or go out on ground jobs, and they come back rested and in better spirits; the homesick ones go home and come back happiest. Crew who have gone a month without a break and are feeling low will ask for one. Grant it and they're grateful; ignore the request for five days and they take it badly.
const RNR_COST=60,RNR_DAYS=2,RNR_GAP=30,RNR_WAIT=5;
function rnrGive(m){if(!CAR||!m||m.st!=='ok'||m.away||!canPay(RNR_COST))return false;money(-RNR_COST);m.away='rnr';m.rnr=(CAR.day||0)+RNR_DAYS;if(HL&&HL.mercs)HL.mercs=HL.mercs.filter(x=>x!==m);
  if(m.rnrAsk){m.mood=clamp((m.mood||0)+2,0,100);delete m.rnrAsk}radio('m:'+mercName(m),'rnr.off',{});return true}
function rnrBack(m){const d=CAR.day||0;m.away=0;delete m.rnr;m.mood=clamp((m.mood||0)+6+(m.quirk==='homesick'?4:0),0,100);m.fat=0;m.rnrLast=d;m.hist=m.hist||[];m.hist.push({d,k:'hist.rnr'});radio('m:'+mercName(m),'rnr.back',{})}
function rnrDay(r){if(!CAR)return 0;const d=CAR.day||0;let n=0;for(const m of CAR.crew){if(m.st==='dead')continue;
    if(m.rnr!==undefined){if(d>=m.rnr){rnrBack(m);n++}continue}
    if(m.rnrAsk!==undefined){if(d-m.rnrAsk>=RNR_WAIT){m.mood=clamp((m.mood||0)-3,0,100);delete m.rnrAsk;m.rnrLast=d;radio('m:'+mercName(m),'rnr.snub',{})}continue}
    if(m.st==='ok'&&!m.away&&(m.mood||0)<40&&d-(m.rnrLast||0)>=RNR_GAP&&(r===undefined?Math.random():r)<.2){m.rnrAsk=d;radio('m:'+mercName(m),'rnr.ask',{});n++}}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rnrD===CAR.day)return;if(CAR.rnrD!==undefined)rnrDay();CAR.rnrD=CAR.day}}
function rnrHTML(){if(!CAR)return'';const away=CAR.crew.filter(m=>m.rnr!==undefined&&m.st!=='dead'),cand=CAR.crew.filter(m=>m.st==='ok'&&!m.away&&(m.rnrAsk!==undefined||(m.mood||0)<50));
  if(!away.length&&!cand.length)return'';let h='<div class="stat">'+th('rnr.title');
  for(const m of away)h+=' '+th('rnr.away',{name:mercName(m)});
  for(const m of cand)h+=' '+B(th(m.rnrAsk!==undefined?'rnr.grant':'rnr.give',{name:mercName(m),cr:nf(RNR_COST)}),()=>{rnrGive(m);renderUI()},{k:'rnr'+m.id,off:!canPay(RNR_COST)});
  return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+rnrHTML()}
