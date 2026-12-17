// ---------------------------------------------------------------- crew meetings: once a week the pilot can call everyone together. Let them air grievances, and the unhappiest feel heard while the hotheads get worked up. Or hand out praise, and the best of them glow while anyone already unhappy hears it as favouritism
const MTG_EVERY=7,MTG_RICH=500,MTG_POOR=100;
function mtgLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function mtgReady(){if(!CAR)return'none';if(mtgLive().length<2)return'few';if(CAR.mtgDay!==undefined&&CAR.day-CAR.mtgDay<MTG_EVERY)return'soon';return''}
function mtgHold(kind){const r=mtgReady();if(r)return r;if(kind!=='gripe'&&kind!=='praise'&&kind!=='money')return'none';const live=mtgLive();CAR.mtgDay=CAR.day;
  if(kind==='money'){const rich=(CAR.cr||0)>=MTG_RICH,poor=(CAR.cr||0)<MTG_POOR;for(const m of live){const g=m.trait==='greedy';
      if(rich)m.mood=clamp((m.mood||0)+(g?2:1),0,100);else if(poor){m.mood=clamp((m.mood||0)-(g?2:1),0,100);m.loy=clamp((m.loy||0)+1,0,100)}}
    radio('pilot',rich?'pilot.mtg_rich':poor?'pilot.mtg_poor':'pilot.mtg_okay',{});saveCareer&&saveCareer();return''}
  if(kind==='gripe'){const low=live.slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0];low.mood=clamp((low.mood||0)+3,0,100);
    for(const m of live)if(m!==low){if(m.quirk==='hothead')m.mood=clamp((m.mood||0)-1,0,100);else if(m.mood<50)m.mood=clamp((m.mood||0)+1,0,100)}radio('pilot','pilot.mtg_gripe',{name:mercName(low)})}
  else{const best=live.slice().sort((a,b)=>(b.lvl||0)-(a.lvl||0)||(b.xp||0)-(a.xp||0))[0];best.mood=clamp((best.mood||0)+2,0,100);best.loy=clamp((best.loy||0)+2,0,100);
    for(const m of live)if(m!==best)m.mood=clamp((m.mood||0)+((m.mood||0)>=50?1:-1),0,100);radio('pilot','pilot.mtg_praise',{name:mercName(best)})}
  saveCareer&&saveCareer();return''}
function mtgHTML(){if(!CAR)return'';const r=mtgReady();if(r==='few'||r==='none')return'';let h='<div class="stat">'+th('mtg.title')+' ';
  if(r==='soon')return h+chip(t('mtg.next',{count:MTG_EVERY-(CAR.day-CAR.mtgDay)}),'#aaa')+'</div>';
  return h+B(th('mtg.gripe'),()=>{mtgHold('gripe');renderUI()},{k:'mtgg'})+' '+B(th('mtg.praise'),()=>{mtgHold('praise');renderUI()},{k:'mtgp'})+' '+B(th('mtg.money'),()=>{mtgHold('money');renderUI()},{k:'mtgm'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mtgHTML()}
// too long without a meeting: with three or more aboard, three weeks of silence makes people feel unheard. They grumble once a week until the pilot calls everyone in
const MTG_LATE=21;
function mtgDaily(){if(!CAR)return 0;const live=mtgLive();if(live.length<3)return 0;if(CAR.mtgSince===undefined)CAR.mtgSince=CAR.day;const gap=CAR.day-(CAR.mtgDay!==undefined?CAR.mtgDay:CAR.mtgSince);
  if(gap<MTG_LATE||(gap-MTG_LATE)%7)return 0;for(const m of live)m.mood=clamp((m.mood||0)-1,0,100);radio('ops','ops.mtg_late',{count:gap});return live.length}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mtgD===CAR.day)return;if(CAR.mtgD!==undefined)mtgDaily();CAR.mtgD=CAR.day}}
