// ---------------------------------------------------------------- a camp breaks: when an outpost has lost most of its riflemen and nobody is left in charge, the rest stop fighting and run for the hills. Catch one on foot and they give up; let them go and the camp is yours to walk into
const RT_LOSS=.6,RT_SP=3.6,RT_FAR=170,RT_GIVE=22,RT_XP=15;
{const sc=spawnCampDefences;spawnCampDefences=function(s){const r=sc(s);if(G&&s&&s.own!=='you'&&s.own!=='relief'){G.rtN=G.rtN||{};G.rtN[s.id]=G.ents.filter(e=>e.k==='inf'&&e.site===s.id&&!e.sn).length}return r}}
function rtLead(id){return G.ents.some(e=>e.off&&e.site===id&&e.hp>0)}
function rtCheck(id){if(!G||!G.rtN||!G.rtN[id]||G.rtN[id]<4)return false;G.rtDone=G.rtDone||{};if(G.rtDone[id])return false;if(rtLead(id))return false;
  const live=G.ents.filter(e=>e.k==='inf'&&e.site===id&&e.hp>0&&!e.sn&&!e.surr&&e.raid===undefined);if(!live.length)return false;
  if(live.length>G.rtN[id]*(1-RT_LOSS))return false;G.rtDone[id]=1;for(const e of live)e.rout=1;
  if(CAR){CAR.rtK=(CAR.rtK||0)+1;addXP(RT_XP)}radio('pilot','pilot.rout',{place:siteName(id)});return true}
function rtFrom(e){let b=null,bd=1e9;for(const o of G.ents)if(o.k==='merc'&&!o.down&&o.hp>0&&!o.gone){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;b=o}}
  const h=typeof HL!=="undefined"?HL:null;if(h&&h.alive){const d=Math.hypot(h.x-e.x,h.z-e.z);if(d<bd){bd=d;b=h}}return b?{x:b.x,z:b.z,d:bd}:null}
function rtStep(e,dt){if(!G||!e||!e.rout||!(e.hp>0)||e.surr)return false;const s=SITE[e.site];
  const f=rtFrom(e);if(f&&f.d<RT_GIVE&&G.ents.some(o=>o.k==='merc'&&!o.down&&o.hp>0&&!o.gone&&Math.hypot(o.x-e.x,o.z-e.z)<RT_GIVE)){
    e.surr={n1:pick(NAMES1),n2:pick(NAMES2),lvl:Math.max(1,(CAR?CAR.pilot.lvl:1)-1+(Math.random()*3|0))};e.hp=0;e.run=false;e.rout=0;
    if(!(G.surrT>0)){G.surrT=40;radio('ops','ops.rt_give',{fac:facName(e.fac)})}return true}
  let dx=s?e.x-s.x:0,dz=s?e.z-s.z:0;if(f){dx+=(e.x-f.x)*2;dz+=(e.z-f.z)*2}let d=Math.hypot(dx,dz);if(d<.01){dx=1;dz=0;d=1}
  const sp=RT_SP*dt*((e.sup||0)>=SUP_PIN?.4:1);e.x+=dx/d*sp;e.z+=dz/d*sp;e.y=terrH(e.x,e.z);e.ry=Math.atan2(-dx,-dz);e.run=true;e.ph=(e.ph||0)+dt*7;e.cd=Math.max(e.cd||0,1.5);e.burstN=0;
  if(s&&Math.hypot(e.x-s.x,e.z-s.z)>RT_FAR){e.gone=1;e.hp=0;return true}return true}
function updRout(dt){if(!G||state!=='play')return;if(G.rtN&&((G.rtT=(G.rtT||0)-dt)<=0)){G.rtT=1;for(const id in G.rtN)rtCheck(id)}for(const e of G.ents)if(e.rout)rtStep(e,dt)}
{const ws=wdStep;wdStep=function(e,dt){if(e&&e.rout)return false;return ws(e,dt)}}
// shooting the ones who run: word gets round. Gun down people who've already quit and their side remembers it; let a broken camp walk away and they remember that too
const RT_SHOT_REP=-2,RT_MERCY_REP=1.5;
{const he=hitEnt;hitEnt=function(e,n,me){const was=e&&e.rout&&e.hp>0;he(e,n,me);if(was&&me&&e.hp<=0&&!e.surr)rtShot(e)}}
function rtShot(e){if(!G||!e||!e.site)return false;G.rtShot=G.rtShot||{};G.rtShot[e.site]=1;e.rout=0;if(CAR){CAR.rtS=(CAR.rtS||0)+1;addRep(e.fac,RT_SHOT_REP,true);
  if(CAR.rtSD!==CAR.day){CAR.rtSD=CAR.day;radio('ops','ops.rt_shot',{fac:facName(e.fac)})}}return true}
function rtSettle(id){if(!G||!G.rtDone||!G.rtDone[id])return false;G.rtSet=G.rtSet||{};if(G.rtSet[id])return false;if(G.ents.some(e=>e.rout&&e.site===id&&e.hp>0))return false;
  G.rtSet[id]=1;const esc=(G.rtEsc||{})[id]||0;if(!esc||(G.rtShot||{})[id])return false;const s=SITE[id],f=s&&s.own;if(!f||!CAR||!CAR.fac[f])return false;
  addRep(f,RT_MERCY_REP,true);CAR.rtM=(CAR.rtM||0)+1;radio('ops','ops.rt_mercy',{fac:facName(f),n:esc});return true}
{const rs=rtStep;rtStep=function(e,dt){const r=rs(e,dt);if(e&&e.gone&&e.rout&&!e.surr&&e.site){e.rout=0;G.rtEsc=G.rtEsc||{};G.rtEsc[e.site]=(G.rtEsc[e.site]||0)+1}return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&state==='play'&&G.rtDone&&G.rtT===1)for(const id in G.rtDone)rtSettle(id)}}
// your people see it too. The devout and the romantics take it hard when someone running away gets shot; hotheads don't mind. Old hands and the devout respect it when a beaten camp is let go
const RT_SEE=300;
function rtWitness(x,z){if(!G)return[];return G.ents.filter(o=>o.k==='merc'&&o.m&&!o.down&&o.hp>0&&!o.gone&&Math.hypot(o.x-x,o.z-z)<RT_SEE).map(o=>o.m)}
function rtFeel(ms,kind){let said=0,n=0;for(const m of ms){let d=0;if(kind==='shot'){if(m.quirk==='pious'||m.quirk==='romantic')d=-6;else if(m.quirk==='hothead')d=2}else if(m.quirk==='pious'||m.quirk==='veteran')d=4;
  if(!d)continue;m.mood=clamp(m.mood+d,0,100);n++;if(d<0||kind==='mercy'){const k=kind==='shot'?'hist.rt_shot':'hist.rt_mercy';if(!(m.hist||[]).some(h=>h.k===k&&h.d===CAR.day))(m.hist=m.hist||[]).push({d:CAR.day,k})}
  if(!said&&(d<0||kind==='mercy')&&CAR[kind==='shot'?'rtFS':'rtFM']!==CAR.day){said=1;CAR[kind==='shot'?'rtFS':'rtFM']=CAR.day;radio('m:'+mercName(m),kind==='shot'?'crew.rt_shot':'crew.rt_mercy')}}return n}
{const rs=rtShot;rtShot=function(e){const r=rs(e);if(r&&CAR)rtFeel(rtWitness(e.x,e.z),'shot');return r}}
{const st=rtSettle;rtSettle=function(id){const r=st(id);const s=SITE[id];if(r&&s&&CAR)rtFeel(rtWitness(s.x,s.z),'mercy');return r}}
