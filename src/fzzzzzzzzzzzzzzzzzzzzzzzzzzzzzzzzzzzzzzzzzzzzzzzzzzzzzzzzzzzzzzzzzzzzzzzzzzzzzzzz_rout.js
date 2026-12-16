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
