// Stargazing: on a clear night the crew can drag blankets onto the hangar roof. Lovers, the homesick and the quiet ones love it, and anyone lost since the last clear night gets a constellation.
const STG_GAP=7,STG_OPEN=2,STG_CHANCE=.25;
function stgLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function stgOpen(){return!!(CAR&&CAR.stgOpen!==undefined&&(CAR.day||0)-CAR.stgOpen<STG_OPEN)}
function stgDaily(roll){if(!CAR||stgLive().length<2)return'';const d=CAR.day||0;if(stgOpen())return'';if(CAR.stgLast!==undefined&&d-CAR.stgLast<STG_GAP)return'';
  if((roll===undefined?Math.random():roll)<STG_CHANCE){CAR.stgOpen=d;radio('pilot','pilot.stg_clear',{});return'clear'}return''}
{const md=mercDies;mercDies=function(m,why){const r=md(m,why);if(CAR&&m){CAR.stgLost=CAR.stgLost||[];if(CAR.stgLost.every(x=>x.id!==m.id))CAR.stgLost.push({id:m.id,nm:mercName(m)})}return r}}
function stgGo(){if(!stgOpen())return'none';const L=stgLive(),d=CAR.day||0;
  for(const m of L){let v=0;if(m.quirk==='romantic')v+=2;if(m.quirk==='homesick')v+=2;if(m.quirk==='loner'||m.quirk==='storyteller')v+=1;
    const p=m.partner!==undefined&&L.find(x=>x.id===m.partner);if(p)v+=2;if(v)m.mood=clamp((m.mood||0)+v,0,100)}
  const lost=(CAR.stgLost||[]).filter(x=>(CAR.stgSky||[]).every(s=>s.id!==x.id));let named=0;
  for(const x of lost){CAR.stgSky=CAR.stgSky||[];CAR.stgSky.push({id:x.id,nm:x.nm,d});named++}
  if(named){for(const m of L)m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.stg_named',{name:CAR.stgSky[CAR.stgSky.length-1].nm})}else radio('pilot','pilot.stg_go',{});
  CAR.stgLost=[];CAR.stgLast=d;delete CAR.stgOpen;saveCareer&&saveCareer();return named?'named':''}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.stgD===CAR.day)return;if(CAR.stgD!==undefined)stgDaily();CAR.stgD=CAR.day}}
function stgHTML(){let h='';if(stgOpen())h+='<div class="stat">'+th('stg.title')+' '+B(th('stg.go'),()=>{stgGo();renderUI()},{k:'stg'})+'</div>';
  if(CAR&&CAR.stgSky&&CAR.stgSky.length)h+='<div class="stat">'+th('stg.sky')+' '+CAR.stgSky.map(s=>t('stg.star',{name:s.nm})).join(', ')+'</div>';return h}
{const cr=TAB.crew;TAB.crew=()=>cr()+stgHTML()}
