// ---------------------------------------------------------------- seasons: the year turns every 15 days, and prices, fires, food and weather turn with it
const SEASONS=['spring','summer','autumn','winter'],SLEN=15;
const seasonOf=d=>SEASONS[Math.floor(((d==null?(CAR?CAR.day:0):d))/SLEN)%4];
const seasonDayN=()=>(CAR?CAR.day:0)%SLEN+1;
const SEAK={spring:{food:1.15,timber:1.1},summer:{fuel:.9,spirits:1.15},autumn:{food:.7,timber:.9},winter:{food:1.3,fuel:1.4,meds:1.2,timber:1.25}};
function seasonK(g){return (SEAK[seasonOf()]||{})[g]||1}
function seasonFireK(){const s=seasonOf();return s==='summer'?2.4:s==='winter'?0:s==='autumn'?.8:.6}
{const f=midPrice;midPrice=function(s,g){return f(s,g)*seasonK(g)}}
function seasonDay(){const s=seasonOf(),prev=CAR.seasonSeen;if(prev!==s){CAR.seasonSeen=s;if(prev){radio('ops','ops.season.'+s);logE('log.season',{season:t('season.'+s)})}
    if(s==='autumn'){const F=CAR.folk;if(F&&F.pop){const n=Math.ceil(F.pop/2)+2;storeAdd('food',n);logE('log.harvest',{count:n})}}}
  const F=CAR.folk;if(s==='winter'){if(F&&F.pop&&!storeTake('food',Math.ceil(F.pop/8))){F.mood=Math.max(0,F.mood-3)}
    if(!(CAR.store&&CAR.store.fuel>0))moodAll(-1);else if(CAR.day%3===0)storeTake('fuel',1)}
  if(s==='autumn'&&F&&F.pop&&CAR.day%3===0)storeAdd('food',1);
  if(s==='spring'&&Math.random()<.25)moodAll(1)}
// snow in winter, warm drizzle in spring, drifting leaves in autumn
function updSeason(dt){if(!G||state!=='play')return;G.snT=(G.snT||0)-dt;if(G.snT>0)return;G.snT=.06;const s=seasonOf(),e=CAM.eye;
  if(s==='winter')for(let i=0;i<5;i++)emit(e[0]+rnd(-60,60),e[1]+rnd(5,30),e[2]+rnd(-60,60),rnd(-.6,.6),rnd(-3,-1.5),rnd(-.6,.6),6,.25,.25,.95,.96,1,.3,2,0);
  else if(s==='spring'&&CAR.day%3===1)for(let i=0;i<5;i++)emit(e[0]+rnd(-40,40),e[1]+rnd(5,25),e[2]+rnd(-40,40),0,-14,0,1.6,.08,.08,.7,.75,.85,0,2,0);
  else if(s==='autumn')for(let i=0;i<2;i++)emit(e[0]+rnd(-50,50),e[1]+rnd(3,20),e[2]+rnd(-50,50),rnd(-1,1),-1.2,rnd(-1,1),7,.3,.3,rnd(.6,.85),rnd(.25,.45),.08,.4,2,0)}
function seasonHTML(){const s=seasonOf();return `<div class="item"><b class="big">${th('season.'+s)}</b> ${chip(th('season.day',{n:seasonDayN(),of:SLEN}),'#9cf')}<p class="small">${th('season.fx.'+s)}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+seasonHTML()}
