// Talent night: an upturned crate for a stage, a torch for a spotlight. Some acts are good. Most are brave.
const TLN_GAP=21,TLN_VOL=['joker','storyteller','romantic','gambler'];
function tlnLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function tlnWeight(m){return m.quirk==='joker'||m.quirk==='storyteller'?3:(m.quirk==='romantic'?2:1)}
function tlnReady(){return CAR&&(CAR.tlnDay===undefined||(CAR.day||0)-CAR.tlnDay>=TLN_GAP)}
function tlnNight(mode,pick){if(!CAR)return'none';const live=tlnLive();if(live.length<3)return'few';if(!tlnReady())return'soon';
  const acts=mode==='all'?live:live.filter(m=>TLN_VOL.includes(m.quirk));if(!acts.length){radio('pilot','pilot.tln_none',{});return'quiet'}
  const tot=acts.reduce((s,m)=>s+tlnWeight(m),0);let r=(pick===undefined?Math.random():pick)*tot,win=acts[acts.length-1];for(const m of acts){r-=tlnWeight(m);if(r<0){win=m;break}}
  const crowd=live.filter(m=>!acts.includes(m)),hk=crowd.find(m=>m.quirk==='hothead'),hush=crowd.some(m=>m.quirk==='veteran'),vic=hk&&!hush?acts.find(m=>m!==win):null;
  for(const m of live){const d=m===win?3:(m===vic?-2:(mode==='all'&&m.quirk==='loner'?-2:1));m.mood=clamp((m.mood||0)+d,0,100)}
  win.tlnWins=(win.tlnWins||0)+1;CAR.tlnDay=CAR.day||0;const champ=win.tlnWins===3;if(champ)win.loy=clamp((win.loy||0)+1,0,100);
  if(vic)radio('m:'+mercName(hk),'crew.tln_heckle',{name:mercName(vic)});radio('m:'+mercName(win),champ?'crew.tln_champ':'crew.tln_win',{});saveCareer&&saveCareer();return{win:win.id,acts:acts.length,heckled:vic?vic.id:null,champ}}
function tlnHTML(){if(!CAR||tlnLive().length<3||!tlnReady())return'';
  return'<div class="stat">'+th('tln.title')+' '+B(th('tln.vol'),()=>{tlnNight('vol');renderUI()},{k:'tlnv'})+' '+B(th('tln.all'),()=>{tlnNight('all');renderUI()},{k:'tlna'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tlnHTML()}
