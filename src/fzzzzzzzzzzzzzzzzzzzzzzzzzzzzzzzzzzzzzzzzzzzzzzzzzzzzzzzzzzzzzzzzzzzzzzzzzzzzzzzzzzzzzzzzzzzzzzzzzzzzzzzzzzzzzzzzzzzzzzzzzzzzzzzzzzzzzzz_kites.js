// Kite day: when the valley wind is steady, the crew can fly kites made from map paper and rotor-blade tape. The best flier earns bragging rights. When it blows too hard, somebody's kite ends up in a pine tree.
const KTE_GAP=5,KTE_MIN=4,KTE_MAX=10;
function kteLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function kteWind(){return CAR?(windOf().s||0):0}
function kteReady(){return!!CAR&&kteLive().length>0&&(CAR.day||0)-(CAR.kteLast??-KTE_GAP)>=KTE_GAP&&kteWind()>=KTE_MIN}
function kteSkill(m){return(m.trait==='swift'?2:0)+(m.trait==='sharp'?1:0)+(m.quirk==='joker'?1:0)+(m.kteWins||0)*.5+(m.lvl||1)*.01}
function kteFly(){if(!kteReady())return'none';const L=kteLive().slice().sort((a,b)=>kteSkill(b)-kteSkill(a));const s=kteWind();CAR.kteLast=CAR.day||0;
  const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};for(const m of L)up(m,1);
  if(s>KTE_MAX){const lost=L[L.length-1];up(lost,-2);CAR.kteTree=(CAR.kteTree||0)+1;radio('m:'+mercName(lost),'kte.tree',{});return'tree'}
  const w=L[0];up(w,2);w.kteWins=(w.kteWins||0)+1;CAR.kteBest=w.id;radio('m:'+mercName(w),'kte.win',{});return'flown'}
function kteHTML(){if(!kteReady())return'';return'<div class="stat">'+th(kteWind()>KTE_MAX?'kte.gusty':'kte.title')+' '+B(th('kte.go'),()=>{kteFly();renderUI()},{k:'ktego'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+kteHTML()}
