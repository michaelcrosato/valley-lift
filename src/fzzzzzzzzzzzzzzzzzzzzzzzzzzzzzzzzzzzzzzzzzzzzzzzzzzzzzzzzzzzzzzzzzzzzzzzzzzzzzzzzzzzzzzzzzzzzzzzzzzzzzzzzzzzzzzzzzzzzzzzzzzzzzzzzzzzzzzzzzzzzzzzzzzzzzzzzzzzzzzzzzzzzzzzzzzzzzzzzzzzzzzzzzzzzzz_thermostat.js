// Round 613: the stove setting. In autumn and winter the crew argue about how warm to keep the bunkhouse, and you settle it. Keeping it warm burns an extra log a day from the woodpile and pleases the homesick, the romantics, the cooks and anyone hurt, while the tough, the swift and the old hands find it stuffy. Keeping it cool saves wood and suits them instead. Middling pleases nobody much and annoys nobody either.
const THM_WARM=m=>m.quirk==='homesick'||m.quirk==='romantic'||m.quirk==='cook'||m.st==='hurt',THM_COOL=m=>m.trait==='tough'||m.trait==='swift'||m.quirk==='veteran';
function thmLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead'&&m.st!=='leave')}
function thmSet(v){if(!CAR||!['warm','mild','cool'].includes(v))return false;CAR.thm=v;return true}
function thmDay(){if(!CAR)return'none';const s=seasonOf();if(s!=='autumn'&&s!=='winter')return'none';let v=CAR.thm||'mild';if(v==='mild')return'none';
  if(v==='warm'){if((CAR.wdp||0)<1)v='cold';else CAR.wdp--}
  let up=0,dn=0;for(const m of thmLive()){const w=THM_WARM(m),c=THM_COOL(m);let d=0;
    if(v==='warm')d=(w?1:0)-(c?1:0);else if(v==='cool')d=(c?1:0)-(w?1:0);else d=w?-1:0;
    if(d){m.mood=clamp((m.mood||0)+d,0,100);d>0?up++:dn++}}
  if(v==='cold'&&(CAR.day||0)%3===0){const m=thmLive().find(THM_WARM);m&&radio('m:'+mercName(m),'thm.nowood',{})}return v}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.thmD===CAR.day)return;if(CAR.thmD!==undefined)thmDay();CAR.thmD=CAR.day}}
function thmHTML(){if(!CAR||!thmLive().length)return'';const s=seasonOf();if(s!=='autumn'&&s!=='winter')return'';const v=CAR.thm||'mild';
  let h='<div class="stat">'+th('thm.title')+' '+th('thm.now_'+v)+' ';for(const k of ['warm','mild','cool'])if(k!==v)h+=B(th('thm.set_'+k),()=>{thmSet(k);renderUI()},{k:'thm'+k})+' ';return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+thmHTML()}
