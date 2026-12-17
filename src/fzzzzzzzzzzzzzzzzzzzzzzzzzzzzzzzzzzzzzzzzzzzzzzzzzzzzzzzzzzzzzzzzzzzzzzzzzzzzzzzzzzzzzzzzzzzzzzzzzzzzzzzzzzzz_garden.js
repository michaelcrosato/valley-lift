// Garden: a vegetable patch behind the hangar. Slow, cheap, and good for the soul.
const GDN_SEED=12,GDN_GROW=12,GDN_SAVE=10;
function gdnLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function gdnPlant(){if(!CAR)return'none';if(CAR.gdn)return'busy';if((CAR.cr||0)<GDN_SEED)return'cash';CAR.cr-=GDN_SEED;CAR.gdn={g:0};radio('pilot','pilot.gdn_plant',{});saveCareer&&saveCareer();return''}
function gdnTender(){const id=CAR&&CAR.gdnBy;if(!id)return null;const m=gdnLive().find(x=>x.id===id);if(!m||(typeof clSick==='function'&&clSick(m)))return null;return m}
function gdnTend(id){if(!CAR)return'none';const m=gdnLive().find(x=>x.id===id);if(!m)return'none';if(CAR.gdnBy===id)return'same';CAR.gdnBy=id;radio('m:'+mercName(m),'crew.gdn_tend',{});saveCareer&&saveCareer();return''}
function gdnHarvest(){const live=gdnLive();const cook=live.some(m=>m.quirk==='cook');const tn=gdnTender();if(tn)tn.mood=clamp((tn.mood||0)+2,0,100);
  for(const m of live)m.mood=clamp((m.mood||0)+2+(cook?1:0)+(m.quirk==='homesick'?1:0),0,100);money(GDN_SAVE,'gdn');CAR.gdnSpare=Math.min(3,(CAR.gdnSpare||0)+1);CAR.gdn=null;CAR.gdnN=(CAR.gdnN||0)+1;radio('ops','ops.gdn_crop',{});return{cook}}
const GDN_FENCE=20;
function gdnFence(){if(!CAR)return'none';if(CAR.gdnFence)return'have';if((CAR.cr||0)<GDN_FENCE)return'cash';CAR.cr-=GDN_FENCE;CAR.gdnFence=true;saveCareer&&saveCareer();return''}
function gdnDaily(rDry,rGoat,rChase){if(!CAR||!CAR.gdn)return null;const r=rDry===undefined?Math.random():rDry;
  const tn=gdnTender();if(r<(tn?.05:.1)){radio('ops','ops.gdn_dry',{});return{dry:true}}CAR.gdn.g++;if(tn)tn.mood=clamp((tn.mood||0)+1,0,100);
  if(!CAR.gdnFence&&!CAR.gte&&(rGoat===undefined?Math.random():rGoat)<.08){const h=gdnLive().find(m=>m.quirk==='hothead');
    if(h&&(rChase===undefined?Math.random():rChase)<.5){h.mood=clamp((h.mood||0)+1,0,100);radio('m:'+mercName(h),'crew.gdn_chase',{});return{g:CAR.gdn.g,goat:'chased'}}
    CAR.gdn.g=Math.max(0,CAR.gdn.g-3);radio('ops','ops.gdn_goat',{});return{g:CAR.gdn.g,goat:'ate'}}if(CAR.gdn.g>=GDN_GROW)return{crop:gdnHarvest()};return{g:CAR.gdn.g}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gdnD===CAR.day)return;if(CAR.gdnD!==undefined)gdnDaily();CAR.gdnD=CAR.day}}
function gdnHTML(){if(!CAR||!gdnLive().length)return'';let h='<div class="stat">'+th('gdn.title')+' ';
  if(!CAR.gdnFence)h+=B(th('gdn.fence',{cost:t('ui.cr',{cr:nf(GDN_FENCE)})}),()=>{if(gdnFence())toast(t('gdn.err_cash'),'bad');renderUI()},{k:'gdnf'})+' ';
  if(CAR.gdn){h+=chip(t('gdn.grow',{d:CAR.gdn.g,n:GDN_GROW}),'#9c8');const tn=gdnTender();if(tn)h+=' '+chip(t('gdn.by',{name:mercName(tn)}),'#9c8');
    else{const c=gdnLive().slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0];if(c)h+=' '+B(th('gdn.tend',{name:mercName(c)}),()=>{gdnTend(c.id);renderUI()},{k:'gdnt'})}}
  else h+=B(th('gdn.plant',{cost:t('ui.cr',{cr:nf(GDN_SEED)})}),()=>{if(gdnPlant())toast(t('gdn.err_cash'),'bad');renderUI()},{k:'gdnp'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gdnHTML()}
// a spare crate from the patch can go to the relief kitchens: goodwill, and the devout feel it most
function gdnGive(){if(!CAR)return'none';if(!(CAR.gdnSpare>0))return'none';CAR.gdnSpare--;if(typeof FAC!=='undefined'&&FAC.relief&&typeof addRep==='function')addRep('relief',2,true);if(typeof deed==='function')deed('mercy',1);
  for(const m of gdnLive())if(m.quirk==='pious')m.mood=clamp((m.mood||0)+2,0,100);radio('pilot','pilot.gdn_give',{});saveCareer&&saveCareer();return''}
function gdnGiveHTML(){if(!CAR||!(CAR.gdnSpare>0))return'';return'<div class="stat">'+chip(t('gdn.spare',{count:CAR.gdnSpare}),'#9c8')+' '+B(th('gdn.give'),()=>{gdnGive();renderUI()},{k:'gdng'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gdnGiveHTML()}
