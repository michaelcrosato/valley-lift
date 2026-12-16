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
// who goes through the pockets matters: a pious merc hates doing it, a gambler is in their element. And sometimes there's a letter home, unsent. It stays with whoever found it
const PT_LET=.08;
function ptFeel(e,b){const m=e&&e.m;if(!m||!CAR)return 0;let d=0;if(m.quirk==='pious')d=-3;else if(m.quirk==='gambler')d=3;
  if(d&&m.ptF!==CAR.day){m.ptF=CAR.day;m.mood=clamp(m.mood+d,0,100);if(d<0)radio('m:'+mercName(m),'crew.pt_pious')}else d=0;
  if(b&&b.ptL==null)b.ptL=Math.random()<PT_LET?1:0;if(!b||!b.ptL)return d;
  CAR.ptL=(CAR.ptL||0)+1;m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.pt_letter'});if(m.quirk==='romantic'||m.quirk==='homesick')m.mood=clamp(m.mood-4,0,100);
  radio('m:'+mercName(m),'crew.pt_letter');return d}
{const tk=ptTake;ptTake=function(e,b){const was=b&&!b.ptk;const r=tk(e,b);if(was&&b.ptk)ptFeel(e,b);return r}}
