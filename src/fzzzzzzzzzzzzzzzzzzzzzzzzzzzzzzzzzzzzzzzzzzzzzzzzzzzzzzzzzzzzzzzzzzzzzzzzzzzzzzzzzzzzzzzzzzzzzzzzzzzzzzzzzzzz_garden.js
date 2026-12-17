// Garden: a vegetable patch behind the hangar. Slow, cheap, and good for the soul.
const GDN_SEED=12,GDN_GROW=12,GDN_SAVE=10;
function gdnLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function gdnPlant(){if(!CAR)return'none';if(CAR.gdn)return'busy';if((CAR.cr||0)<GDN_SEED)return'cash';CAR.cr-=GDN_SEED;CAR.gdn={g:0};radio('pilot','pilot.gdn_plant',{});saveCareer&&saveCareer();return''}
function gdnHarvest(){const live=gdnLive();const cook=live.some(m=>m.quirk==='cook');
  for(const m of live)m.mood=clamp((m.mood||0)+2+(cook?1:0)+(m.quirk==='homesick'?1:0),0,100);money(GDN_SAVE,'gdn');CAR.gdn=null;CAR.gdnN=(CAR.gdnN||0)+1;radio('ops','ops.gdn_crop',{});return{cook}}
function gdnDaily(rDry){if(!CAR||!CAR.gdn)return null;const r=rDry===undefined?Math.random():rDry;
  if(r<.1){radio('ops','ops.gdn_dry',{});return{dry:true}}CAR.gdn.g++;if(CAR.gdn.g>=GDN_GROW)return{crop:gdnHarvest()};return{g:CAR.gdn.g}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gdnD===CAR.day)return;if(CAR.gdnD!==undefined)gdnDaily();CAR.gdnD=CAR.day}}
function gdnHTML(){if(!CAR||!gdnLive().length)return'';let h='<div class="stat">'+th('gdn.title')+' ';
  if(CAR.gdn)h+=chip(t('gdn.grow',{d:CAR.gdn.g,n:GDN_GROW}),'#9c8');
  else h+=B(th('gdn.plant',{cost:nf(GDN_SEED)+' '+t('ui.cr')}),()=>{if(gdnPlant())toast(t('gdn.err_cash'),'bad');renderUI()},{k:'gdnp'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gdnHTML()}
