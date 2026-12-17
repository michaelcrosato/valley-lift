// Chili cook-off: every few weeks a few hands each claim a pot on the stove and you judge. The cook takes losing badly; the audience just takes seconds.
const CHL_EVERY=25,CHL_COST=4,CHL_WAIT=3;
function chlLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function chlPick(){const L=chlLive(),c=L.filter(m=>m.quirk==='cook'),o=L.filter(m=>m.quirk!=='cook').sort((a,b)=>(b.mood||0)-(a.mood||0)||String(a.id).localeCompare(String(b.id)));return c.concat(o).slice(0,3)}
function chlDaily(){if(!CAR)return'';const d=CAR.day||0,L=chlLive();
  if(CAR.chl){if(d-CAR.chl.day>=CHL_WAIT){for(const m of L)if(CAR.chl.ids.includes(m.id))m.mood=clamp((m.mood||0)-1,0,100);delete CAR.chl;CAR.chlLast=d;return'cold'}return''}
  if(L.length<3)return'';if(CAR.chlLast===undefined){CAR.chlLast=d;return''}if(d-CAR.chlLast<CHL_EVERY)return'';
  const E=chlPick();CAR.chl={day:d,ids:E.map(m=>m.id)};radio('pilot','pilot.chl_open',{count:E.length});return'open'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.chlD===CAR.day)return;if(CAR.chlD!==undefined)chlDaily();CAR.chlD=CAR.day}}
function chlJudge(id){if(!CAR||!CAR.chl)return'none';const L=chlLive(),E=L.filter(m=>CAR.chl.ids.includes(m.id)),w=E.find(m=>m.id===id);if(!w)return'none';if((CAR.cr||0)<CHL_COST)return'cash';CAR.cr-=CHL_COST;
  for(const m of L){let v=0;if(m===w)v=3;else if(E.includes(m))v=m.quirk==='cook'?-2:(m.quirk==='hothead'?-1:0);else v=1;if(v)m.mood=clamp((m.mood||0)+v,0,100)}
  w.loy=clamp((w.loy||0)+1,0,100);w.chlWins=(w.chlWins||0)+1;radio('m:'+mercName(w),'crew.chl_win',{});delete CAR.chl;CAR.chlLast=CAR.day||0;saveCareer&&saveCareer();return''}
function chlHTML(){if(!CAR||!CAR.chl)return'';const E=chlLive().filter(m=>CAR.chl.ids.includes(m.id));if(!E.length)return'';
  return'<div class="stat">'+th('chl.title',{cost:t('ui.cr',{cr:nf(CHL_COST)})})+' '+E.map((m,i)=>B(th('chl.pick',{name:mercName(m)}),()=>{const e=chlJudge(m.id);if(e==='cash')toast(t('chl.err_cash'),'bad');renderUI()},{k:'chl'+i})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+chlHTML()}
// Round 522: picking the same pot twice running looks like favouritism, and a three-time winner's chili goes on the menu for good.
function chlFav(id,E){if(CAR.chlPrev!==id)return 0;let n=0;for(const m of E)if(m.id!==id){m.mood=clamp((m.mood||0)-1,0,100);n++}return n}
{const oj=chlJudge;chlJudge=function(id){const E=CAR&&CAR.chl?chlLive().filter(m=>CAR.chl.ids.includes(m.id)):[];const r=oj(id);if(r!=='')return r;
  CAR.chlFavN=chlFav(id,E);CAR.chlPrev=id;const w=chlLive().find(m=>m.id===id);if(w&&w.chlWins===3&&!(CAR.chlHouse&&CAR.chlHouse.id===id)){CAR.chlHouse={id,nm:mercName(w)};radio('pilot','pilot.chl_house',{name:mercName(w)})}return r}}
function chlHouseDaily(){if(!CAR||!CAR.chlHouse)return'';const d=CAR.day||0;if(d%5)return'';const L=chlLive();if(!L.some(m=>m.id===CAR.chlHouse.id))return'';for(const m of L)m.mood=clamp((m.mood||0)+1,0,100);return'menu'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.chlHD===CAR.day)return;if(CAR.chlHD!==undefined)chlHouseDaily();CAR.chlHD=CAR.day}}
function chlHouseHTML(){return CAR&&CAR.chlHouse?'<div class="stat">'+th('chl.house',{name:CAR.chlHouse.nm})+'</div>':''}
{const cr=TAB.crew;TAB.crew=()=>cr()+chlHouseHTML()}
