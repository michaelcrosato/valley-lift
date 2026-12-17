// Tattoos: the crew's own emblem, inked in a back room in town. Matching ink binds a crew together.
const INK_COST=6,INK_SET=3;
function inkLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
const INK_CLEAN=12;
function inkGet(id,roll,clean){const cost=clean?INK_CLEAN:INK_COST;if(!CAR)return'none';const m=inkLive().find(x=>x.id===id);if(!m)return'none';if(m.ink!==undefined&&m.ink!==false)return'have';if(m.quirk==='pious')return'pious';if((CAR.cr||0)<cost)return'cash';
  CAR.cr-=cost;if(!clean&&(roll===undefined?Math.random():roll)<.1){m.inkSore=3;radio('m:'+mercName(m),'crew.ink_sore',{})}m.ink=CAR.day||0;m.mood=clamp((m.mood||0)+((m.quirk==='hothead'||m.quirk==='joker')?2:1)+(m.inkLeft?2:0),0,100);if(m.inkLeft){m.inkLeft=false;radio('ops','ops.ink_join',{name:mercName(m)})}radio('m:'+mercName(m),'crew.ink_get',{});
  const inked=inkLive().filter(x=>x.ink!==undefined&&x.ink!==false);if(!CAR.inkSet&&inked.length>=INK_SET){CAR.inkSet=true;for(const x of inked)x.loy=clamp((x.loy||0)+1,0,100);radio('ops','ops.ink_set',{count:inked.length})}
  saveCareer&&saveCareer();return''}
function inkHTML(){if(!CAR)return'';const live=inkLive();if(!live.length)return'';const inked=live.filter(m=>m.ink!==undefined&&m.ink!==false);const next=live.find(m=>(m.ink===undefined||m.ink===false)&&m.quirk!=='pious');
  if(!inked.length&&!next)return'';let h='<div class="stat">'+th('ink.title')+' '+chip(t('ink.count',{count:inked.length}),'#a9c');
  if(next)h+=' '+B(th('ink.get',{name:mercName(next),cost:t('ui.cr',{cr:nf(INK_COST)})}),()=>{if(inkGet(next.id)==='cash')toast(t('ink.err_cash'),'bad');renderUI()},{k:'inkg'})+' '+B(th('ink.clean',{cost:t('ui.cr',{cr:nf(INK_CLEAN)})}),()=>{if(inkGet(next.id,0,true)==='cash')toast(t('ink.err_cash'),'bad');renderUI()},{k:'inkc'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+inkHTML()}
// when someone who wore the emblem falls, the others can have the name inked beneath it
const INK_MEM=4,INK_MEM_D=14;
{const md=mercDies;mercDies=function(m,why){md(m,why);if(!CAR||!m||m.ink===undefined||m.ink===false)return;CAR.inkLost={id:m.id,name:mercName(m),day:CAR.day||0}}}
function inkMemOk(m){const L=CAR&&CAR.inkLost;return!!(L&&m&&m.id!==L.id&&m.ink!==undefined&&m.ink!==false&&m.inkMem!==L.id&&(CAR.day||0)-L.day<=INK_MEM_D)}
function inkMemorial(id){if(!CAR)return'none';const m=inkLive().find(x=>x.id===id);if(!m||!inkMemOk(m))return'none';if((CAR.cr||0)<INK_MEM)return'cash';
  CAR.cr-=INK_MEM;m.inkMem=CAR.inkLost.id;m.mood=clamp((m.mood||0)+3,0,100);if(m.quirk==='veteran')m.loy=clamp((m.loy||0)+1,0,100);
  radio('m:'+mercName(m),'crew.ink_mem',{name:CAR.inkLost.name});saveCareer&&saveCareer();return''}
function inkMemHTML(){if(!CAR)return'';const m=inkLive().find(inkMemOk);if(!m)return'';
  return'<div class="stat">'+B(th('ink.mem',{who:mercName(m),name:CAR.inkLost.name,cost:t('ui.cr',{cr:nf(INK_MEM)})}),()=>{if(inkMemorial(m.id)==='cash')toast(t('ink.err_cash'),'bad');renderUI()},{k:'inkm'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+inkMemHTML()}
// once the emblem is the crew's mark, the ones without it start to notice
function inkDaily(){if(!CAR)return 0;for(const m of inkLive())if(m.inkSore>0){m.inkSore--;m.mood=clamp((m.mood||0)-1,0,100)}if(!CAR.inkSet)return 0;let n=0;for(const m of inkLive()){if((m.ink!==undefined&&m.ink!==false)||m.quirk==='pious'||m.inkLeft===false&&m.inkOut>=10)continue;
  m.inkOut=(m.inkOut||0)+1;if(m.inkOut===10&&!m.inkLeft){m.inkLeft=true;m.mood=clamp((m.mood||0)-1,0,100);n++}}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.inkD===CAR.day)return;if(CAR.inkD!==undefined)inkDaily();CAR.inkD=CAR.day}}
