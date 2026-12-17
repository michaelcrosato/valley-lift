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
// Round 545: a kite stuck in a pine can be climbed for, by someone quick or sturdy. And once the camp has a proven champion, the outfit across the ridge sends a challenge with a small wager on it.
const KTE_WAGER=5,KTE_CHAMP=3,KTE_CLIMB=.5;
{const of=kteFly;kteFly=function(){const L=kteLive().slice().sort((a,b)=>kteSkill(b)-kteSkill(a));const r=of();if(r==='tree'){const m=L[L.length-1];CAR.kteStuck={id:m.id,d:CAR.day||0}}return r}}
function kteClimb(c,roll){const s=CAR&&CAR.kteStuck;if(!s||!c||c.st==='dead')return'none';const own=kteLive().find(m=>m.id===s.id);delete CAR.kteStuck;
  const good=c.trait==='swift'||c.trait==='tough'||(roll===undefined?Math.random():roll)<KTE_CLIMB;
  if(good){c.mood=clamp((c.mood||0)+1,0,100);if(own)own.mood=clamp((own.mood||0)+2,0,100);radio('m:'+mercName(c),'kte.got',{});return'got'}
  c.mood=clamp((c.mood||0)-2,0,100);radio('m:'+mercName(c),'kte.fell',{});return'fell'}
function kteChamp(){let b=null;for(const m of kteLive())if((m.kteWins||0)>=KTE_CHAMP&&(!b||m.kteWins>b.kteWins))b=m;return b}
function kteDuel(roll){const c=kteChamp();if(!c||CAR.kteDueled===c.kteWins)return'none';if(!canPay(KTE_WAGER))return'cr';CAR.kteDueled=c.kteWins;
  const p=Math.min(.85,.4+kteSkill(c)*.1);if((roll===undefined?Math.random():roll)<p){money(KTE_WAGER);c.mood=clamp((c.mood||0)+3,0,100);for(const m of kteLive())if(m!==c)m.mood=clamp((m.mood||0)+1,0,100);CAR.kteCups=(CAR.kteCups||0)+1;radio('m:'+mercName(c),'kte.duel_win',{});return'won'}
  money(-KTE_WAGER);c.mood=clamp((c.mood||0)-1,0,100);radio('m:'+mercName(c),'kte.duel_lose',{});return'lost'}
{const oh=kteHTML;kteHTML=function(){let s=oh();const st=CAR&&CAR.kteStuck,c=kteChamp();
  if(st){const own=kteLive().find(m=>m.id===st.id);const cl=kteLive().filter(m=>m!==own).sort((a,b)=>((b.trait==='swift'||b.trait==='tough')-(a.trait==='swift'||a.trait==='tough')))[0];
    if(own&&cl)s+='<div class="stat">'+th('kte.stuck',{name:mercName(own)})+' '+B(th('kte.climb',{name:mercName(cl)}),()=>{kteClimb(cl);renderUI()},{k:'kteclimb'})+'</div>';else if(!own)delete CAR.kteStuck}
  if(c&&CAR.kteDueled!==c.kteWins)s+='<div class="stat">'+th('kte.duel',{name:mercName(c)})+' '+B(th('kte.accept',{cr:t('ui.cr',{cr:nf(KTE_WAGER)})}),()=>{if(kteDuel()==='cr')toast(t('ui.need_cr',{cr:nf(KTE_WAGER)}),'bad');renderUI()},{k:'kteduel'})+'</div>';return s}}
