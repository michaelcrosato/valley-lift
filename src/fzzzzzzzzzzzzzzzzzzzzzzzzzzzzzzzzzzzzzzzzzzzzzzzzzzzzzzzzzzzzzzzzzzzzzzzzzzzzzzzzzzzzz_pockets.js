// ---------------------------------------------------------------- the fallen's pockets: once a fight goes quiet, a merc standing near enemy dead walks over and searches them. A few credits, now and then a rifle for the armoury, and once in a while something worth keeping. A quartermaster knows where people hide things
const PT_R=30,PT_Q=120,PT_T=2.2,PT_ARMS=.25,PT_LOOT=.06;
function ptQuiet(e){return!G.ents.some(f=>isTgt(f)&&entHostile(f)&&f.hp>0&&Math.hypot(f.x-e.x,f.z-e.z)<PT_Q)}
function ptBody(e){let b=null,bd=PT_R;for(const f of G.ents){if(f.k!=='inf'||f.hp>0||f.gone||f.ptk||f.surr||f.wnd||f.ptBy||!f.fac||f.fac==='you'||f.fac==='relief')continue;
  const d=Math.hypot(f.x-e.x,f.z-e.z);if(d<bd){bd=d;b=f}}return b}
function ptTake(e,b){if(!b||b.ptk)return 0;b.ptk=1;const qm=e.m&&e.m.role==='qm';const cr=Math.round(rnd(15,60)*(qm?2:1)/5)*5;money(cr);
  if(Math.random()<PT_ARMS*(qm?1.6:1))storeAdd('arms',1);if(Math.random()<PT_LOOT)dropLoot(b.x+1,b.z+1,{});
  if(CAR){CAR.ptN=(CAR.ptN||0)+1;if(e.m&&CAR.ptD!==CAR.day){CAR.ptD=CAR.day;radio('m:'+mercName(e.m),'crew.pockets')}}return cr}
function ptStep(e,dt){if(!G||!e||e.k!=='merc'||e.down||!(e.hp>0))return false;const b=e.ptB;
  if(b){if(b.ptk||b.gone||b.surr||b.hp>0){b.ptBy=null;e.ptB=null;e.ptT=0;return false}
    if(e.st==='hold'&&Math.hypot(b.x-e.x,b.z-e.z)<1.6){e.ptT=(e.ptT||0)+dt;e.cd=Math.max(e.cd||0,.5);if(e.ptT<PT_T)return true;ptTake(e,b);b.ptBy=null;e.ptB=null;e.ptT=0;return true}
    return false}
  if(e.st!=='hold')return false;if((e.ptC=(e.ptC||0)-dt)>0)return false;e.ptC=1;if(!ptQuiet(e))return false;const nb=ptBody(e);if(!nb)return false;
  nb.ptBy=e;e.ptB=nb;e.ptT=0;const a=Math.atan2(e.x-nb.x,e.z-nb.z);e.tx=nb.x+Math.sin(a)*.9;e.tz=nb.z+Math.cos(a)*.9;e.st='out';return true}
{const um=updMerc;updMerc=function(e,dt){if(ptStep(e,dt)&&e.ptT>0)return;um(e,dt)}}
