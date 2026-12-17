// Camp library: a shelf of battered paperbacks in the hangar. The readers love it; everyone else uses it as a doorstop.
const LIB_CRATE=10,LIB_STALE=20,LIB_MAX=4;
function libLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function libReader(m){return m.quirk==='loner'||m.quirk==='storyteller'||m.trait==='sharp'}
function libStale(){return!!(CAR&&CAR.libN>0&&CAR.libFresh!==undefined&&(CAR.day||0)-CAR.libFresh>=LIB_STALE)}
function libBuy(){if(!CAR)return'none';const full=(CAR.libN||0)>=LIB_MAX;if(full&&!libStale())return'full';if((CAR.cr||0)<LIB_CRATE)return'cash';CAR.cr-=LIB_CRATE;if(!full)CAR.libN=(CAR.libN||0)+1;CAR.libFresh=CAR.day||0;
  for(const m of libLive())if(libReader(m))m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.lib_buy',{});saveCareer&&saveCareer();return''}
function libDaily(){if(!CAR||!(CAR.libN>0))return 0;const d=CAR.day||0;let n=0;
  if(d%3===0){const stale=CAR.libFresh!==undefined&&d-CAR.libFresh>=LIB_STALE;if(!stale)for(const m of libLive())if((libReader(m)||m.quirk==='homesick')&&!(typeof clSick==='function'&&clSick(m))){m.mood=clamp((m.mood||0)+1,0,100);n++}}
  if(d%7===0&&!libStale()){const st=libLive().find(m=>m.quirk==='storyteller');if(st){for(const m of libLive())if(!libReader(m)&&m.quirk!=='homesick')m.mood=clamp((m.mood||0)+1,0,100);radio('m:'+mercName(st),'crew.lib_aloud',{})}}
  return n}
const LIB_LEND=14;
function libLend(roll){if(!CAR)return'none';if((CAR.libN||0)<2)return'few';if(libStale())return'stale';const d=CAR.day||0;if(CAR.libLent!==undefined&&d-CAR.libLent<LIB_LEND)return'soon';
  CAR.libLent=d;addRep('relief',1,true);deed('mercy',1);for(const m of libLive())if(m.quirk==='pious')m.mood=clamp((m.mood||0)+1,0,100);
  const r=roll===undefined?Math.random():roll;const lost=r<.2;if(lost)CAR.libN=Math.max(0,CAR.libN-1);
  radio('pilot',lost?'pilot.lib_lend_lost':'pilot.lib_lend',{});saveCareer&&saveCareer();return lost?'lost':'ok'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.libD===CAR.day)return;if(CAR.libD!==undefined)libDaily();CAR.libD=CAR.day}}
function libHTML(){if(!CAR||!libLive().length)return'';const n=CAR.libN||0;const stale=n&&CAR.libFresh!==undefined&&(CAR.day||0)-CAR.libFresh>=LIB_STALE;
  let h='<div class="stat">'+th('lib.title')+' '+chip(t(stale?'lib.stale':'lib.shelf',{count:n}),stale?'#a98':'#9ab');
  if(n<LIB_MAX||stale)h+=' '+B(th('lib.buy',{cost:t('ui.cr',{cr:nf(LIB_CRATE)})}),()=>{const e=libBuy();if(e==='cash')toast(t('lib.err_cash'),'bad');renderUI()},{k:'libb'});if(n>=2&&!stale&&(CAR.libLent===undefined||(CAR.day||0)-CAR.libLent>=LIB_LEND))h+=' '+B(th('lib.lend'),()=>{libLend();renderUI()},{k:'libl'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+libHTML()}
