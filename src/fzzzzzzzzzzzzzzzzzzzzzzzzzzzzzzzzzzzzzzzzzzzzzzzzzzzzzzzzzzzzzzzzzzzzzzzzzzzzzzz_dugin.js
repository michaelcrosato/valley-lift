// ---------------------------------------------------------------- digging in: crew left holding a spot scrape out cover. After a while they're dug in, and incoming fire pins them less and hurts them less. An engineer nearby digs everyone in twice as fast. Moving gives the cover up
const DI_T=20,DI_SUP=.6,DI_DMG=.8,DI_ENG_R=20;
function diStep(e,dt){if(!G||!e||e.k!=='merc'||e.down||!(e.hp>0))return false;if(e.st!=='hold'||e.run){e.dug=0;e.digT=0;return false}if(e.dug)return true;
  const eng=G.ents.some(o=>o.k==='merc'&&!o.down&&o.m&&o.m.role==='engineer'&&Math.hypot(o.x-e.x,o.z-e.z)<DI_ENG_R);e.digT=(e.digT||0)+dt*(eng?2:1);
  if(Math.random()<dt*2)emit(e.x+rnd(-.6,.6),e.y+.2,e.z+rnd(-.6,.6),rnd(-.6,.6),rnd(.8,1.6),rnd(-.6,.6),rnd(.5,.9),.4,1.2,.42,.36,.28,.6,1,-1);
  if(e.digT>=DI_T){e.dug=1;if(CAR&&CAR.diD!==CAR.day&&e.m){CAR.diD=CAR.day;radio('m:'+mercName(e.m),'crew.dug_in')}return true}return false}
function updDugIn(dt){if(!G||state!=='play')return;for(const e of G.ents)if(e.k==='merc')diStep(e,dt)}
{const su=supUs;supUs=function(e){const b=e&&e.sup||0;const r=su(e);if(e&&e.dug&&(e.sup||0)>b)e.sup=b+(e.sup-b)*DI_SUP;return e?e.sup:r}}
{const mh=mercHit;mercHit=function(e,n){if(e&&e.dug)n*=DI_DMG;return mh(e,n)}}
