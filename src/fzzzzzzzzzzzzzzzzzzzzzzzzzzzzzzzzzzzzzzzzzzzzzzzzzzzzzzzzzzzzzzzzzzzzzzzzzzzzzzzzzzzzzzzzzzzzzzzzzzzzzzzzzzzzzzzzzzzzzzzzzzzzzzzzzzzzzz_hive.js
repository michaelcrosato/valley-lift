// The beehive: set up a hive behind the stores and pick a keeper. Calm keepers get honey every so often, to sell in the village or share round camp. A hothead keeper gets stung.
const HIV_COST=6,HIV_EVERY=10,HIV_SELL=5;
function hivLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function hivKeeper(){const h=CAR&&CAR.hive;return h&&h.k!==undefined?hivLive().find(m=>m.id===h.k)||null:null}
function hivCalm(m){return m.quirk==='pious'||m.quirk==='loner'||m.quirk==='veteran'||m.trait==='sharp'}
function hivBuild(){if(!CAR)return'none';if(CAR.hive)return'have';if(!canPay(HIV_COST))return'cr';money(-HIV_COST);CAR.hive={d:CAR.day||0,jars:0};return''}
function hivSetKeeper(m){if(!CAR||!CAR.hive||!m||m.st==='dead')return'none';CAR.hive.k=m.id;return''}
function hivDaily(){const h=CAR&&CAR.hive;if(!h)return'';const k=hivKeeper();if(!k||((CAR.day||0)-h.d)%HIV_EVERY||(CAR.day||0)===h.d)return'';
  if(k.quirk==='hothead'){k.mood=clamp((k.mood||0)-2,0,100);radio('m:'+mercName(k),'hiv.stung',{});return'stung'}
  h.jars=(h.jars||0)+(hivCalm(k)?2:1);k.mood=clamp((k.mood||0)+1,0,100);radio('m:'+mercName(k),'hiv.honey',{});return'honey'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hivD===CAR.day)return;if(CAR.hivD!==undefined)hivDaily();CAR.hivD=CAR.day}}
function hivUse(how){const h=CAR&&CAR.hive;if(!h||!(h.jars>0))return'none';h.jars--;
  if(how==='sell'){money(HIV_SELL);return'sold'}if(how==='share'){for(const m of hivLive())m.mood=clamp((m.mood||0)+(m.quirk==='cook'?2:1),0,100);return'shared'}h.jars++;return'none'}
function hivHTML(){if(!CAR||!hivLive().length)return'';const h=CAR.hive;let s='<div class="stat">'+th('hiv.title')+' ';
  if(!h)return s+B(th('hiv.build',{cost:t('ui.cr',{cr:nf(HIV_COST)})}),()=>{if(hivBuild()==='cr')toast(t('ui.need_cr',{cr:nf(HIV_COST)}),'bad');renderUI()},{k:'hivb'})+'</div>';
  const k=hivKeeper();s+=k?th('hiv.keeper',{name:mercName(k)}):th('hiv.nokeeper');
  const pick=hivLive().filter(m=>m!==k).sort((a,b)=>hivCalm(b)-hivCalm(a))[0];if(pick)s+=' '+B(th('hiv.set',{name:mercName(pick)}),()=>{hivSetKeeper(pick);renderUI()},{k:'hivk'});
  if(h.jars>0)s+='<br>'+th('hiv.jars',{count:h.jars})+' '+B(th('hiv.sell',{cr:t('ui.cr',{cr:nf(HIV_SELL)})}),()=>{hivUse('sell');renderUI()},{k:'hivs'})+' '+B(th('hiv.share'),()=>{hivUse('share');renderUI()},{k:'hivh'});
  return s+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hivHTML()}
// Round 543: now and then the bees swarm. A steady keeper catches the swarm in a box and the camp has two hives; anyone else watches the honey fly off. And a spoon of honey shared round camp soothes the worst cold in the bunks.
const HIV_SWARM_EVERY=30,HIV_SWARM=.25;
function hivSwarm(roll){const h=CAR&&CAR.hive;if(!h)return'';const age=(CAR.day||0)-h.d;if(!age||age%HIV_SWARM_EVERY)return'';if((roll===undefined?Math.random():roll)>=HIV_SWARM)return'';
  const k=hivKeeper();if(k&&hivCalm(k)&&(k.trait==='sharp'||k.quirk==='veteran')&&(h.n||1)<2){h.n=2;k.mood=clamp((k.mood||0)+2,0,100);radio('m:'+mercName(k),'hiv.caught',{});return'caught'}
  h.jars=0;if(k)k.mood=clamp((k.mood||0)-1,0,100);radio('pilot','pilot.hiv_swarm',{});return'swarm'}
{const od=hivDaily;hivDaily=function(roll){const h=CAR&&CAR.hive;const before=h?(h.jars||0):0;const r=od();if(r==='honey'&&h.n>1)h.jars+=((h.jars||0)-before)*(h.n-1);const s=hivSwarm(roll);return s||r}}
{const ou=hivUse;hivUse=function(how){const r=ou(how);if(r==='shared'){const sick=hivLive().filter(m=>clSick(m)).sort((a,b)=>(b.clSick||0)-(a.clSick||0))[0];if(sick){sick.clSick=0;CAR.hivCured=(CAR.hivCured||0)+1;return'cured'}}return r}}
