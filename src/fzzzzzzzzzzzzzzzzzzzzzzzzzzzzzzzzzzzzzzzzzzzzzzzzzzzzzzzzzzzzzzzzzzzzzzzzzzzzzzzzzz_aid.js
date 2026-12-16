// ---------------------------------------------------------------- the enemy wounded: not everyone you put down is dead. For a couple of minutes after a fight, a medic who reaches a wounded enemy can patch them up, and they come with you as a prisoner instead of dying where they fell
const AID_P=.3,AID_T=120,AID_R=8,AID_HINT=60;
{const he=hitEnt;hitEnt=function(e,n,me){const was=e&&e.hp>0;he(e,n,me);if(was&&e.k==='inf'&&e.hp<=0&&!e.surr&&!e.gone&&e.fac&&e.fac!=='you'&&e.fac!=='relief'&&G){e.dAt=G.t;e.wnd=Math.random()<AID_P?1:0}}}
const aidMedic=e=>G.ents.find(o=>o.k==='merc'&&!o.down&&o.hp>0&&!o.gone&&o.m&&o.m.role==='medic'&&Math.hypot(o.x-e.x,o.z-e.z)<AID_R);
function aidStep(e){if(!G||!e||!e.wnd||e.aided||e.surr||e.gone||e.hp>0)return false;if(G.t-(e.dAt||0)>AID_T){e.wnd=0;return false}
  if(CAR&&CAR.aidHD!==CAR.day&&G.ents.some(o=>o.k==='merc'&&!o.down&&o.hp>0&&!o.gone&&Math.hypot(o.x-e.x,o.z-e.z)<AID_HINT)){CAR.aidHD=CAR.day;radio('ops','ops.aid_hint')}
  const md=aidMedic(e);if(!md)return false;e.aided=1;e.wnd=0;e.surr={n1:pick(NAMES1),n2:pick(NAMES2),lvl:Math.max(1,(CAR?CAR.pilot.lvl:1)-1+(Math.random()*3|0)),aid:1};
  if(CAR){CAR.aidN=(CAR.aidN||0)+1;const m=md.m;m.hist=m.hist||[];if(!m.hist.some(h=>h.k==='hist.aid_enemy'))m.hist.push({d:CAR.day,k:'hist.aid_enemy'});mercXP(m,6)}
  radio('m:'+mercName(md.m),'crew.aid');return true}
function updAid(dt){if(!G||state!=='play')return;if((G.aidT=(G.aidT||0)-dt)>0)return;G.aidT=.5;for(const e of G.ents)if(e.wnd)aidStep(e)}
// you can see who's still alive: the wounded stir, and a thin trail of breath and dust rises off them in the cold. And someone you patched up doesn't forget it: they arrive at the cells grateful and far easier to win over
const AID_PM=20;
{const ua=updAid;updAid=function(dt){ua(dt);if(!G||state!=='play'||G.aidT!==.5)return;G.aidP=(G.aidP||0)+1;if(G.aidP%3)return;
  for(const e of G.ents)if(e.wnd&&!e.gone&&e.hp<=0)emit(e.x+rnd(-.3,.3),e.y+.5,e.z+rnd(-.3,.3),rnd(-.2,.2),.7,rnd(-.2,.2),1.6,.25,.9,.86,.55,.5,1.2,2,-.05)}}
function aidTake(p){if(!p||p.aid)return false;p.aid=1;p.mood=clamp(p.mood+AID_PM,0,100);radio('ops','ops.aid_taken',{name:prisName(p)});return true}
{const pa=prisAction;prisAction=function(h){const r=pa(h);if(!r||!r.fn)return r;const e=surrNear(h);if(!e||!e.surr||!e.surr.aid)return r;const fn=r.fn;r.fn=()=>{const n=(h.pris||[]).length;fn();if(h.pris&&h.pris.length>n)aidTake(h.pris[h.pris.length-1])};return r}}
// their medics: bigger camps keep someone who patches up their own. They run to the wounded and put them back on their feet, so a fight drags on until you find the medic. Get to the wounded first, or drop the medic
const EM_STR=60,EM_LV=5,EM_R=45,EM_SP=3.2,EM_T=6,EM_HP=4;
function emPost(s){if(!G||!CAR||!s||s.own==='you'||s.own==='relief')return 0;const str=(CAR.fac[s.own]||{}).str||50;if(!(str>EM_STR||CAR.pilot.lvl>=EM_LV))return 0;
  const e=G.ents.find(e=>e.k==='inf'&&e.site===s.id&&!e.sn&&!e.off&&!e.rad&&!e.emd&&e.fac===s.own);if(!e)return 0;e.emd=1;return 1}
{const sc=spawnCampDefences;spawnCampDefences=function(s){const r=sc(s);if(G)emPost(s);return r}}
function emStep(m,dt){if(!G||!m||!m.emd||!(m.hp>0)||m.surr||m.rout)return false;if((m.sup||0)>=SUP_PIN){m.emT=0;return false}
  let w=m.emW;if(!w||!w.wnd||w.gone||w.aided||w.surr){w=null;let bd=EM_R;for(const e of G.ents)if(e.wnd&&e.hp<=0&&!e.gone&&!e.surr&&e.fac===m.fac){const d=Math.hypot(e.x-m.x,e.z-m.z);if(d<bd){bd=d;w=e}}m.emW=w;m.emT=0}
  if(!w)return false;const dx=w.x-m.x,dz=w.z-m.z,d=Math.hypot(dx,dz);
  if(d>1.5){const sp=Math.min(d-1.2,EM_SP*dt);m.x+=dx/d*sp;m.z+=dz/d*sp;m.y=terrH(m.x,m.z);m.ry=Math.atan2(-dx,-dz);m.run=true;m.ph=(m.ph||0)+dt*6;m.cd=Math.max(m.cd||0,1);m.burstN=0;return true}
  m.run=false;m.cd=Math.max(m.cd||0,1);m.burstN=0;m.emT=(m.emT||0)+dt;if(m.emT<EM_T)return true;
  w.wnd=0;w.dead=0;w.hp=EM_HP;w.sup=1;m.emT=0;m.emW=null;G.emN=(G.emN||0)+1;if(CAR&&CAR.emD!==CAR.day&&(m.seen||w.seen)){CAR.emD=CAR.day;radio('pilot','pilot.en_medic')}return true}
function updEnMedic(dt){if(!G||state!=='play')return;for(const e of G.ents)if(e.emd)emStep(e,dt)}
{const ua=updAid;updAid=function(dt){ua(dt);updEnMedic(dt)}}
// a captured enemy medic keeps their trade: win them over and they join you as a medic
function emTag(p){if(!p||p.emd)return false;p.emd=1;radio('ops','ops.em_taken',{name:prisName(p)});return true}
{const pa=prisAction;prisAction=function(h){const r=pa(h);if(!r||!r.fn)return r;const e=surrNear(h);if(!e||!e.emd)return r;const fn=r.fn;r.fn=()=>{const n=(h.pris||[]).length;fn();if(h.pris&&h.pris.length>n)emTag(h.pris[h.pris.length-1])};return r}}
function emNew(p,c0,k0){if(!CAR||!p)return null;const m=CAR.crew.length>c0?CAR.crew[CAR.crew.length-1]:(CAR.cands||[]).length>k0?CAR.cands[0]:null;
  if(!m||m.n1!==p.n1||m.n2!==p.n2)return null;return m}
{const tu=PRIS_ACT.turn;PRIS_ACT.turn=p=>{const c0=CAR.crew.length,k0=(CAR.cands||[]).length;tu(p);if(!p||!p.emd)return;const m=emNew(p,c0,k0);if(!m)return;m.role='medic';
  toast(t('em.joined',{name:mercName(m)}),'good')}}
