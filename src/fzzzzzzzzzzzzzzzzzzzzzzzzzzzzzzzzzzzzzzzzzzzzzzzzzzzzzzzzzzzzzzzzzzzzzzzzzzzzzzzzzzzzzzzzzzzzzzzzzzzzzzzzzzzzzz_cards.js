// Card nights: a deck, a crate for a table, matchsticks for chips. Someone always wins too often.
const CRD_GAP=7;
function crdLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function crdWeight(m){return m.quirk==='gambler'?3:(m.trait==='sharp'?2:1)}
function crdNight(pick){if(!CAR)return'none';const live=crdLive();if(live.length<3)return'few';if(CAR.crdDay!==undefined&&(CAR.day||0)-CAR.crdDay<CRD_GAP)return'soon';
  const tot=live.reduce((s,m)=>s+crdWeight(m),0);let r=(pick===undefined?Math.random():pick)*tot,win=live[live.length-1];for(const m of live){r-=crdWeight(m);if(r<0){win=m;break}}
  for(const m of live){const d=m===win?3:(m.quirk==='hothead'?-1:1);m.mood=clamp((m.mood||0)+d,0,100)}if(win.partner){const pt=live.find(m=>m.id===win.partner);if(pt)pt.mood=clamp((pt.mood||0)+1,0,100)}win.crdWins=(win.crdWins||0)+1;CAR.crdDay=CAR.day||0;CAR.crdStreak=CAR.crdLast===win.id?(CAR.crdStreak||1)+1:1;CAR.crdLast=win.id;let cheat=false;
  if(CAR.crdStreak>=3){cheat=true;CAR.crdStreak=0;win.mood=clamp((win.mood||0)-4,0,100);for(const m of live)if(m!==win)m.mood=clamp((m.mood||0)-1,0,100);
    const acc=live.find(m=>m!==win&&m.quirk==='hothead')||live.find(m=>m!==win);radio('m:'+mercName(acc),'crew.crd_cheat',{name:mercName(win)});saveCareer&&saveCareer();return{win:win.id,cheat}}
  radio('m:'+mercName(win),'crew.crd_win',{});saveCareer&&saveCareer();return{win:win.id,cheat}}
function crdHTML(){if(!CAR)return'';const live=crdLive();if(live.length<3)return'';const ok=CAR.crdDay===undefined||(CAR.day||0)-CAR.crdDay>=CRD_GAP;if(!ok)return'';
  return'<div class="stat">'+B(th('crd.night'),()=>{crdNight();renderUI()},{k:'crdn'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+crdHTML()}
