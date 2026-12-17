// Lights-out: a camp rule you set. Early nights please the old hands and the devout; late nights please the card players and the talkers, and burn lamp oil. Every few days the rule is felt.
const LTO_EVERY=3,LTO_OIL=1,LTO_MODES=['early','normal','late'];
function ltoLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function ltoMode(){return CAR&&LTO_MODES.includes(CAR.lto)?CAR.lto:'normal'}
function ltoSet(mode){if(!CAR||!LTO_MODES.includes(mode))return'none';if(ltoMode()===mode)return'same';CAR.lto=mode;CAR.ltoSince=CAR.day||0;return''}
function ltoFeel(m,mode){const q=m.quirk;if(mode==='early')return(q==='veteran'||q==='pious'||m.trait==='sharp')?1:((q==='joker'||q==='gambler')?-1:0);
  if(mode==='late')return(q==='joker'||q==='gambler'||q==='storyteller')?1:((q==='veteran'||q==='pious')?-1:0);return 0}
function ltoDaily(){if(!CAR)return'';const d=CAR.day||0,mode=ltoMode();if(mode==='normal'||d%LTO_EVERY)return'';const L=ltoLive();if(!L.length)return'';
  if(mode==='late'){if((CAR.cr||0)<LTO_OIL){CAR.lto='normal';radio('pilot','pilot.lto_dark',{});return'dark'}CAR.cr-=LTO_OIL}
  for(const m of L){const v=ltoFeel(m,mode);if(v)m.mood=clamp((m.mood||0)+v,0,100)}return mode}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ltoD===CAR.day)return;if(CAR.ltoD!==undefined)ltoDaily();CAR.ltoD=CAR.day}}
function ltoHTML(){if(!CAR||!ltoLive().length)return'';const cur=ltoMode();return'<div class="stat">'+th('lto.title')+' '+LTO_MODES.map(k=>B(th('lto.'+k)+(k===cur?' ✓':''),()=>{ltoSet(k);renderUI()},{k:'lto'+k,cls:k===cur?'primary':''})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ltoHTML()}
// Round 533: early nights mean a rested night watch, and now and then the gamblers sneak a card game under a blanket after lights-out. The old hands hear every shuffle.
const LTO_SNEAK=.2;
{const on=nwtNight;nwtNight=function(roll,roll2){const w=CAR?nwtWho():null;const r=on(roll,roll2);if(r==='watched'&&w&&ltoMode()==='early'&&w.quirk!=='loner'&&w.quirk!=='veteran'){w.mood=clamp((w.mood||0)+1,0,100);CAR.ltoRested=(CAR.ltoRested||0)+1}return r}}
function ltoSneak(roll){const L=ltoLive();if(!L.some(m=>m.quirk==='gambler'))return'';if((roll===undefined?Math.random():roll)>=LTO_SNEAK)return'';
  for(const m of L){if(m.quirk==='gambler')m.mood=clamp((m.mood||0)+2,0,100);else if(m.quirk==='veteran')m.mood=clamp((m.mood||0)-1,0,100)}CAR.ltoSneak=(CAR.ltoSneak||0)+1;radio('pilot','pilot.lto_sneak',{});return'sneak'}
{const od=ltoDaily;ltoDaily=function(roll){const r=od();if(r==='early')CAR.ltoLastSneak=ltoSneak(roll);return r}}
