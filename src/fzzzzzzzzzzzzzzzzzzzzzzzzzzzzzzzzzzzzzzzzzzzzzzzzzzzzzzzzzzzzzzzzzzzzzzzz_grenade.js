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
