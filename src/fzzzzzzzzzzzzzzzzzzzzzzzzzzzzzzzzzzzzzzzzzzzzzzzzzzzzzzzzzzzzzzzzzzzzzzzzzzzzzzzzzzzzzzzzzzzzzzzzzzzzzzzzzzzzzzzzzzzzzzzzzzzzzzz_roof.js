// Leaky roof: the bunkroom roof gives up now and then. Buckets and grumbling until you patch it cheap, or pay for a proper job that lasts. A veteran on the ladder saves the labour.
const LEK_PATCH=2,LEK_FIX=8,LEK_PATCH_DAYS=8,LEK_FIX_DAYS=30,LEK_FIRST=15;
function lekLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function lekCost(kind){const base=kind==='fix'?LEK_FIX:LEK_PATCH;return lekLive().some(m=>m.quirk==='veteran'&&m.trait!=='cheap')?Math.max(1,base-1):base}
function lekDaily(){if(!CAR||!lekLive().length)return'';const d=CAR.day||0;if(CAR.lekNext===undefined){CAR.lekNext=d+LEK_FIRST;return''}
  if(CAR.lek){CAR.lek++;for(const m of lekLive())if(m.quirk!=='loner'&&m.trait!=='tough')m.mood=clamp((m.mood||0)-1,0,100);if(CAR.lek===4&&typeof clCatch==='function'){const L=lekLive();const m=L[d%L.length];if(m)clCatch(m)}return'drip'}
  if(d>=CAR.lekNext){CAR.lek=1;radio('pilot','pilot.lek_start',{});return'leak'}return''}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.lekD===CAR.day)return;if(CAR.lekD!==undefined)lekDaily();CAR.lekD=CAR.day}}
function lekMend(kind){if(!CAR||!CAR.lek)return'none';const c=lekCost(kind);if((CAR.cr||0)<c)return'cash';CAR.cr-=c;delete CAR.lek;CAR.lekNext=(CAR.day||0)+(kind==='fix'?LEK_FIX_DAYS:LEK_PATCH_DAYS);
  if(kind==='fix')for(const m of lekLive())m.mood=clamp((m.mood||0)+1,0,100);CAR.lekFixes=(CAR.lekFixes||0)+1;radio('pilot',kind==='fix'?'pilot.lek_fix':'pilot.lek_patch',{});saveCareer&&saveCareer();return''}
function lekHTML(){if(!CAR||!CAR.lek)return'';const go=k=>()=>{const e=lekMend(k);if(e==='cash')toast(t('lek.err_cash'),'bad');renderUI()};
  return'<div class="stat">'+th('lek.title',{count:CAR.lek})+' '+B(th('lek.patch',{cost:nf(lekCost('patch'))+' '+t('ui.cr')}),go('patch'),{k:'lekp'})+' '+B(th('lek.fix',{cost:nf(lekCost('fix'))+' '+t('ui.cr')}),go('fix'),{k:'lekf'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+lekHTML()}
