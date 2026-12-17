// Tattoos: the crew's own emblem, inked in a back room in town. Matching ink binds a crew together.
const INK_COST=6,INK_SET=3;
function inkLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function inkGet(id){if(!CAR)return'none';const m=inkLive().find(x=>x.id===id);if(!m)return'none';if(m.ink!==undefined&&m.ink!==false)return'have';if(m.quirk==='pious')return'pious';if((CAR.cr||0)<INK_COST)return'cash';
  CAR.cr-=INK_COST;m.ink=CAR.day||0;m.mood=clamp((m.mood||0)+((m.quirk==='hothead'||m.quirk==='joker')?2:1),0,100);radio('m:'+mercName(m),'crew.ink_get',{});
  const inked=inkLive().filter(x=>x.ink!==undefined&&x.ink!==false);if(!CAR.inkSet&&inked.length>=INK_SET){CAR.inkSet=true;for(const x of inked)x.loy=clamp((x.loy||0)+1,0,100);radio('ops','ops.ink_set',{count:inked.length})}
  saveCareer&&saveCareer();return''}
function inkHTML(){if(!CAR)return'';const live=inkLive();if(!live.length)return'';const inked=live.filter(m=>m.ink!==undefined&&m.ink!==false);const next=live.find(m=>(m.ink===undefined||m.ink===false)&&m.quirk!=='pious');
  if(!inked.length&&!next)return'';let h='<div class="stat">'+th('ink.title')+' '+chip(t('ink.count',{count:inked.length}),'#a9c');
  if(next)h+=' '+B(th('ink.get',{name:mercName(next),cost:nf(INK_COST)+' '+t('ui.cr')}),()=>{if(inkGet(next.id)==='cash')toast(t('ink.err_cash'),'bad');renderUI()},{k:'inkg'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+inkHTML()}
