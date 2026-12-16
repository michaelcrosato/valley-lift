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
const PT_LET=.08,PT_LMAX=8;
function ptFeel(e,b){const m=e&&e.m;if(!m||!CAR)return 0;let d=0;if(m.quirk==='pious')d=-3;else if(m.quirk==='gambler')d=3;
  if(d&&m.ptF!==CAR.day){m.ptF=CAR.day;m.mood=clamp(m.mood+d,0,100);if(d<0)radio('m:'+mercName(m),'crew.pt_pious')}else d=0;
  if(b&&b.ptL==null)b.ptL=Math.random()<PT_LET?1:0;if(!b||!b.ptL)return d;
  CAR.ptL=(CAR.ptL||0)+1;if(b.fac&&FAC[b.fac]){CAR.ptLs=CAR.ptLs||[];if(CAR.ptLs.length<PT_LMAX)CAR.ptLs.push({f:b.fac,d:CAR.day})}m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.pt_letter'});if(m.quirk==='romantic'||m.quirk==='homesick')m.mood=clamp(m.mood-4,0,100);
  radio('m:'+mercName(m),'crew.pt_letter');return d}
{const tk=ptTake;ptTake=function(e,b){const was=b&&!b.ptk;const r=tk(e,b);if(was&&b.ptk)ptFeel(e,b);return r}}
// the letters can go home. Land at a town their side holds and hand them over: it won't end a war, but people remember who brought word of their dead
const PT_REP=2;
function ptLetFor(h){if(!CAR||!(CAR.ptLs||[]).length||!h||h.kind!=='heli')return null;for(const s of towns()){if(!atTown(h,s.id))continue;const n=CAR.ptLs.filter(l=>l.f===s.own).length;if(n)return{s,n}}return null}
function ptDeliver(s){if(!CAR||!s)return 0;const mine=(CAR.ptLs||[]).filter(l=>l.f===s.own);if(!mine.length)return 0;CAR.ptLs=CAR.ptLs.filter(l=>l.f!==s.own);
  addRep(s.own,PT_REP*mine.length);CAR.ptDel=(CAR.ptDel||0)+mine.length;radio('ops','ops.pt_deliver',{count:mine.length,place:siteName(s.id)});
  for(const m of CAR.crew||[])if(m.quirk==='pious'||m.quirk==='romantic')m.mood=clamp(m.mood+2,0,100);saveCareer();return mine.length}
function ptAction(h){const L=ptLetFor(h);if(!L)return null;return{k:'act.pt_letters',v:{count:L.n},fn:()=>{ptDeliver(L.s);return'ok'}}}
{const pa=pkAction;pkAction=function(h){return pa(h)||ptAction(h)}}
// the map remembers where the letters go: each town whose people you're carrying letters for gets a mark until you've been
function ptMarks(){if(!G||!CAR)return 0;const fs=new Set((CAR.ptLs||[]).map(l=>l.f));G.marks=(G.marks||[]).filter(m=>!m.ptm);let n=0;
  for(const s of towns())if(fs.has(s.own)){G.marks.push({x:s.x,z:s.z,k:'mark.letters',ptm:1});n++}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play')return;if((G.ptMT=(G.ptMT||0)-dt)>0)return;G.ptMT=2;
  const k=(CAR.ptLs||[]).map(l=>l.f).sort().join()+'|'+towns().map(s=>s.own).join();if(k!==G.ptMK||!(G.marks||[]).some(m=>m.ptm)&&(CAR.ptLs||[]).length){G.ptMK=k;ptMarks()}}}
// some sides wire their dead. A camp that knows you as ruthless does it more often. An engineer spots the wire and takes the charge for the armoury; anyone else finds out the hard way
const PT_TRAP=.05,PT_TRAP_R=.15,PT_TDMG=35;
function ptTrap(e,b){if(!b||b.ptX!=null&&b.ptX!==1)return 0;if(b.ptX==null){b.ptX=Math.random()<(typeof cdName==='function'&&cdName()==='ruthless'?PT_TRAP_R:PT_TRAP)?1:0;if(!b.ptX)return 0}
  b.ptX=2;const m=e&&e.m;if(m&&m.role==='engineer'){storeAdd('arms',1);mercXP(m,8);radio('m:'+mercName(m),'crew.pt_disarm');return 1}
  boom(b.x,(b.y||0)+.4,b.z,.8);if(SFX.boom)SFX.boom();if(e)mercHit(e,PT_TDMG);if(m)radio('m:'+mercName(m),'crew.pt_trap');return 2}
{const tk=ptTake;ptTake=function(e,b){if(b&&!b.ptk&&ptTrap(e,b)===2){b.ptk=1;return 0}return tk(e,b)}}
