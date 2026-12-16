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
