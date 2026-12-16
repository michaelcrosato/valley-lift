// ---------------------------------------------------------------- smoke grenades: each of your people carries smoke. Pinned under fire, they pop it, and riflemen can't pick out anyone they can't see through it. The stock refills overnight, one more with a quartermaster at base
const GR_N=1,GR_K=.6,GR_CD=12;
const grMax=()=>GR_N+(typeof staffN==='function'&&staffN('qm')>0?1:0);
const grHave=m=>m?(m.smk===undefined?grMax():m.smk):0;
function grInCloud(x,z){return !!(G&&G.clouds&&G.clouds.some(c=>c.t>2&&Math.hypot(c.x-x,c.z-z)<c.r))}
function grPop(e){if(!G||!e||e.k!=='merc'||e.down||!(e.hp>0)||!e.m)return false;if((e.sup||0)<SUP_PIN||(e.grCd||0)>0||grHave(e.m)<=0||grInCloud(e.x,e.z))return false;
  e.m.smk=grHave(e.m)-1;e.grCd=GR_CD;smokeCloud(e.x,terrH(e.x,e.z),e.z,GR_K);CAR&&(CAR.grN=(CAR.grN||0)+1);
  if(CAR&&CAR.grD!==CAR.day){CAR.grD=CAR.day;radio('ops','ops.gr_pop',{name:mercName(e.m)})}return true}
function grHid(m,e){return !!(e&&m&&typeof smokeBlocks==='function'&&smokeBlocks(e.x,e.y+1.5,e.z,m.x,(m.y||0)+1,m.z))}
function updGrenade(dt){if(!G||state!=='play')return;for(const e of G.ents)if(e.k==='merc'){if(e.grCd>0)e.grCd-=dt;grPop(e)}}
function grDay(){if(!CAR)return 0;const n=grMax();for(const m of CAR.crew)m.smk=n;return n}
function grHTML(){if(!CAR||!CAR.crew.length)return'';const n=grMax();return`<h3>${th('gr.title')}</h3><div class="item"><p class="small dim">${th('gr.note',{n})}</p>${chip(th('gr.used',{n:CAR.grN||0}),'#c9c9c0')}</div>`}
{const cr=TAB.crew;TAB.crew=()=>cr()+grHTML()}
// the other side carries smoke too: riflemen at stronger outposts pop it when pinned. Nobody, theirs or yours, can pick a target through smoke, so it cuts both ways. Your people under their own smoke steady faster
const GR_EN_STR=60,GR_SUP_K=2;
function grArm(s){if(!G||!CAR||!s||s.own==='you'||s.own==='relief')return 0;const str=(CAR.fac[s.own]||{}).str||50;const n=str>GR_EN_STR?2:CAR.pilot.lvl>=5?1:0;let k=0;
  for(const e of G.ents){if(k>=n)break;if(e.k==='inf'&&e.site===s.id&&!e.sn&&!e.smk&&e.fac===s.own){e.smk=1;k++}}return k}
{const sc=spawnCampDefences;spawnCampDefences=function(s){const r=sc(s);if(G)grArm(s);return r}}
function grEnPop(e){if(!G||!e||e.k!=='inf'||!(e.hp>0)||!(e.smk>0)||(e.sup||0)<SUP_PIN||grInCloud(e.x,e.z))return false;e.smk--;smokeCloud(e.x,terrH(e.x,e.z),e.z,GR_K);
  if(CAR&&CAR.grE!==CAR.day){CAR.grE=CAR.day;radio('pilot','pilot.en_smoke')}return true}
{const ug=updGrenade;updGrenade=function(dt){ug(dt);if(!G||state!=='play')return;for(const e of G.ents){if(e.k==='inf'&&e.smk>0)grEnPop(e);else if(e.k==='merc'&&e.sup>0&&grInCloud(e.x,e.z))e.sup=Math.max(0,e.sup-dt*SUP_FADE*(GR_SUP_K-1))}}}
