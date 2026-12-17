// Camp sauna: a shed of planks, a stove and a bucket. Builds nothing but goodwill, and sweats a cold out a day early.
const SAU_COST=30,SAU_EVERY=4,SAU_WOOD=2;
function sauLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function sauBuild(){if(!CAR)return'none';if(CAR.sau)return'have';if((CAR.cr||0)<SAU_COST)return'cash';CAR.cr-=SAU_COST;CAR.sau=CAR.day||0;radio('pilot','pilot.sau_build',{});saveCareer&&saveCareer();return''}
function sauDaily(){if(!CAR||CAR.sau===undefined||CAR.sau===false)return 0;const d=CAR.day||0;if(d%SAU_EVERY!==0)return 0;let n=0,first=null;
  if((CAR.cr||0)<SAU_WOOD){CAR.sauCold=(CAR.sauCold||0)+1;radio('pilot','pilot.sau_cold',{});return 0}CAR.cr-=SAU_WOOD;
  const L=sauLive(),well=L.filter(m=>!(typeof clSick==='function'&&clSick(m))),hot=well.filter(m=>m.quirk==='hothead').length>=2,ids=new Set(well.map(m=>m.id)),bread=well.some(m=>m.quirk==='cook')?1:0;
  for(const m of L){const sick=typeof clSick==='function'&&clSick(m);if(sick){if(m.clSick>1)m.clSick--;continue}
    const dm=bread+(hot&&m.quirk==='hothead'?-1:1+(m.trait==='tough'?1:0)+(m.quirk==='veteran'?1:0)+(m.partner&&ids.has(m.partner)?1:0));
    m.mood=clamp((m.mood||0)+dm,0,100);n++;if(!first)first=m}
  if(hot)CAR.sauRow=(CAR.sauRow||0)+1;
  if(first)radio('m:'+mercName(first),hot?'crew.sau_row':'crew.sau_soak',{});return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.sauD===CAR.day)return;if(CAR.sauD!==undefined)sauDaily();CAR.sauD=CAR.day}}
function sauHTML(){if(!CAR||!sauLive().length)return'';let h='<div class="stat">'+th('sau.title')+' ';
  if(CAR.sau!==undefined&&CAR.sau!==false)h+=chip(t('sau.built',{cost:t('ui.cr',{cr:nf(SAU_WOOD)})}),'#c97');
  else h+=B(th('sau.build',{cost:t('ui.cr',{cr:nf(SAU_COST)})}),()=>{const e=sauBuild();if(e==='cash')toast(t('sau.err_cash'),'bad');renderUI()},{k:'saub'});
  return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+sauHTML()}
