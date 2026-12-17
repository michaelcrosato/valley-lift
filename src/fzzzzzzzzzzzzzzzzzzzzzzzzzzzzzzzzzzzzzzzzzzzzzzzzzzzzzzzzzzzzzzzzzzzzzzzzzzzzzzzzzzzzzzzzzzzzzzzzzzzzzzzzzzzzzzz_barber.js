// Haircuts: once a month the crew gets shorn, either by the one with the steadiest hands or by the barber in town.
const BRB_GAP=30,BRB_TOWN=3;
function brbLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function brbCutter(){const live=brbLive();return live.find(m=>m.trait==='sharp')||live.find(m=>m.quirk==='veteran')||live[0]||null}
function brbDay(how,rolls){if(!CAR)return'none';const live=brbLive();if(!live.length)return'none';if(CAR.brbDay!==undefined&&(CAR.day||0)-CAR.brbDay<BRB_GAP)return'soon';
  const out={good:0,bad:0};if(how==='town'){const cost=BRB_TOWN*live.length;if((CAR.cr||0)<cost)return'cash';CAR.cr-=cost;for(const m of live)m.mood=clamp((m.mood||0)+1,0,100);out.good=live.length}
  else{const c=brbCutter();const sk=Math.min(.95,(c.trait==='sharp'?.8:.5)+.05*Math.min(4,c.brbXp||0));c.brbXp=(c.brbXp||0)+1;let i=0;for(const m of live){if(m===c)continue;const r=rolls&&rolls[i]!==undefined?rolls[i]:Math.random();i++;
      if(r<sk){m.mood=clamp((m.mood||0)+2,0,100);out.good++}else{m.mood=clamp((m.mood||0)-(m.quirk==='romantic'?3:2),0,100);out.bad++}}
    if(!out.bad&&out.good>=2){out.sharp=true;for(const m of live)m.loy=clamp((m.loy||0)+1,0,100)}
    if(out.bad)for(const m of live)if(m.quirk==='joker')m.mood=clamp((m.mood||0)+1,0,100);radio('m:'+mercName(c),out.bad?'crew.brb_bad':'crew.brb_good',{})}
  CAR.brbDay=CAR.day||0;saveCareer&&saveCareer();return out}
function brbHTML(){if(!CAR)return'';const live=brbLive();if(live.length<2)return'';if(CAR.brbDay!==undefined&&(CAR.day||0)-CAR.brbDay<BRB_GAP)return'';const c=brbCutter();
  return'<div class="stat">'+th('brb.title')+' '+B(th('brb.home',{name:mercName(c)}),()=>{brbDay('home');renderUI()},{k:'brbh'})+' '+
    B(th('brb.town',{cost:t('ui.cr',{cr:nf(BRB_TOWN*live.length)})}),()=>{if(brbDay('town')==='cash')toast(t('brb.err_cash'),'bad');renderUI()},{k:'brbt'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+brbHTML()}
// left too long, the crew starts to look like a pack of strays, and the tidy ones mind
function brbDaily(){if(!CAR)return 0;const since=(CAR.day||0)-(CAR.brbDay!==undefined?CAR.brbDay:0);if(since<45||(since-45)%7)return 0;let n=0;
  for(const m of brbLive())if(m.quirk==='veteran'||m.trait==='sharp'){m.mood=clamp((m.mood||0)-1,0,100);n++}if(n)radio('ops','ops.brb_shaggy',{});return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.brbD===CAR.day)return;if(CAR.brbD!==undefined)brbDaily();CAR.brbD=CAR.day}}
