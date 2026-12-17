// The camp goat: the one that kept eating the garden, now on a rope by the hangar. It gives milk, eats everything, and has opinions about hotheads.
const GTE_COST=5,GTE_FEED=1,GTE_EVERY=3;
function gteLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function gteAdopt(){if(!CAR)return'none';if(CAR.gte)return'have';if((CAR.cr||0)<GTE_COST)return'cash';CAR.cr-=GTE_COST;CAR.gte={day:CAR.day||0};radio('pilot','pilot.gte_adopt',{});saveCareer&&saveCareer();return''}
function gteDaily(){if(!CAR||!CAR.gte)return null;const d=CAR.day||0,L=gteLive();let out=null;
  if(d%GTE_EVERY===0){if((CAR.cr||0)<GTE_FEED){delete CAR.gte;CAR.gteGone=d;radio('pilot','pilot.gte_gone',{});return'gone'}CAR.cr-=GTE_FEED;
    const ok=m=>!(typeof clSick==='function'&&clSick(m));const cook=L.find(m=>m.quirk==='cook'&&ok(m));
    if(cook){for(const m of L)m.mood=clamp((m.mood||0)+1,0,100);radio('m:'+mercName(cook),'crew.gte_cheese',{});out='cheese'}
    else{for(const m of L)if(m.quirk==='homesick')m.mood=clamp((m.mood||0)+1,0,100);out='milk'}}
  if(d%9===0){const h=L.find(m=>m.quirk==='hothead');if(h){h.mood=clamp((h.mood||0)-1,0,100);for(const m of L)if(m.quirk==='joker')m.mood=clamp((m.mood||0)+1,0,100);radio('m:'+mercName(h),'crew.gte_butt',{});out=(out?out+'+':'')+'butt'}}
  return out}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gteD===CAR.day)return;if(CAR.gteD!==undefined)gteDaily();CAR.gteD=CAR.day}}
function gteHTML(){if(!CAR||!gteLive().length)return'';if(!CAR.gte&&!CAR.gdn&&CAR.gteGone===undefined)return'';let h='<div class="stat">'+th('gte.title')+' ';
  if(CAR.gte)h+=chip(t('gte.have',{cost:nf(GTE_FEED)+' '+t('ui.cr')}),'#bb9');
  else h+=B(th('gte.adopt',{cost:nf(GTE_COST)+' '+t('ui.cr')}),()=>{const e=gteAdopt();if(e==='cash')toast(t('gte.err_cash'),'bad');renderUI()},{k:'gtea'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gteHTML()}
