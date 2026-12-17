// Barn dance: every few weeks you can clear the hangar floor and light the lamps. Couples dance together, romantics live for it, loners keep to the wall by choice, and whoever is left without a partner feels it.
const DNC_EVERY=20,DNC_COST=3,DNC_WAIT=4;
function dncLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function dncOpen(){return!!(CAR&&CAR.dncOpen!==undefined&&(CAR.day||0)-CAR.dncOpen<=DNC_WAIT)}
function dncDaily(){if(!CAR)return'';const d=CAR.day||0;if(CAR.dncOpen!==undefined&&d-CAR.dncOpen>DNC_WAIT){delete CAR.dncOpen;return'lapsed'}
  if(CAR.dncOpen===undefined&&dncLive().length>=4&&d-(CAR.dncLast??-DNC_EVERY)>=DNC_EVERY){CAR.dncOpen=d;radio('pilot','pilot.dnc_ask',{});return'open'}return''}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.dncD===CAR.day)return;if(CAR.dncD!==undefined)dncDaily();CAR.dncD=CAR.day}}
function dncPairs(){const L=dncLive(),by=new Map(L.map(m=>[m.id,m])),used=new Set(),pairs=[];let caller=L.find(m=>m.quirk==='storyteller')||L.find(m=>m.quirk==='joker')||null;
  if(caller)used.add(caller.id);for(const m of L)if(m.quirk==='loner')used.add(m.id);
  for(const m of L){if(used.has(m.id))continue;const p=m.partner!==undefined?by.get(m.partner):null;if(p&&!used.has(p.id)){pairs.push([m,p,true]);used.add(m.id);used.add(p.id)}}
  const rest=L.filter(m=>!used.has(m.id)).sort((a,b)=>(b.mood||0)-(a.mood||0));for(let i=0;i+1<rest.length;i+=2)pairs.push([rest[i],rest[i+1],false]);
  const wall=rest.length%2?rest[rest.length-1]:null;return{pairs,caller,wall}}
function dncGo(){if(!dncOpen())return'none';if(!canPay(DNC_COST))return'cr';money(-DNC_COST);const{pairs,caller,wall}=dncPairs();
  const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  for(const[a,b,cp]of pairs)for(const m of[a,b])up(m,(cp?2:1)+(m.quirk==='romantic'?2:0)+(m.trait==='swift'?1:0));
  if(caller)up(caller,1);if(wall)up(wall,-1);delete CAR.dncOpen;CAR.dncLast=CAR.day||0;CAR.dncN=(CAR.dncN||0)+1;
  CAR.dncLastNight={n:pairs.length,caller:caller?caller.id:null,wall:wall?wall.id:null};radio(caller?'m:'+mercName(caller):'pilot',caller?'dnc.call':'pilot.dnc_on',{});saveCareer&&saveCareer();return'danced'}
function dncHTML(){if(!CAR||!dncOpen())return'';return'<div class="stat">'+th('dnc.title')+' '+B(th('dnc.go',{cost:t('ui.cr',{cr:nf(DNC_COST)})}),()=>{if(dncGo()==='cr')toast(t('ui.need_cr',{cr:nf(DNC_COST)}),'bad');renderUI()},{k:'dncgo',cls:'primary'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+dncHTML()}
