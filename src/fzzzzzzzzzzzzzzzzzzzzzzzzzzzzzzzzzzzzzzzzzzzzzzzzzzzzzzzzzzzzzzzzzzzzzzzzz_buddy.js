// ---------------------------------------------------------------- buddy aid: with no medic in reach, a teammate who stays close to someone who's down keeps pressure on the wound. The bleed-out clock runs at a third of its speed, and the buddy throws smoke over them if they still have any
const BA_R=15,BA_K=1/3;
function baBuddy(e){if(!G||!e||!e.down)return null;let best=null,bd=BA_R;for(const o of G.ents)if(o!==e&&o.k==='merc'&&!o.down&&o.hp>0&&!o.gone){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;best=o}}return best}
const baMedic=e=>!!(G&&G.ents.some(o=>o.k==='merc'&&!o.down&&o.m&&o.m.role==='medic'&&Math.hypot(o.x-e.x,o.z-e.z)<40));
function baStep(e,dt){if(!e||!e.down||e.gone||baMedic(e))return false;const b=baBuddy(e);if(!b)return false;e.downT-=dt*(1-BA_K);
  if(!e.baSaid&&e.m&&b.m){e.baSaid=1;radio('m:'+mercName(b.m),'crew.buddy',{name:mercName(e.m)});CAR&&(CAR.baN=(CAR.baN||0)+1)}
  if(b.m&&grHave(b.m)>0&&!grInCloud(e.x,e.z)&&!((b.grCd||0)>0)){b.m.smk=grHave(b.m)-1;b.grCd=GR_CD;smokeCloud(e.x,terrH(e.x,e.z),e.z,GR_K)}return true}
{const um=updMerc;updMerc=function(e,dt){const r=um(e,dt);if(e&&e.down&&!e.gone)baStep(e,dt);return r}}
// carrying out: when the squad mounts up, a teammate close by picks up someone who's down and carries them to the door at a jog instead of a crawl. The two come home closer for it
const CA_SP=3.8,CA_R=6,CA_BOND=6;
function caCarrier(e){if(!G||!e||!e.down)return null;for(const o of G.ents)if(o!==e&&o.k==='merc'&&!o.down&&o.hp>0&&!o.gone&&o.st==='board'&&Math.hypot(o.x-e.x,o.z-e.z)<CA_R)return o;return null}
function caStep(e,dt){const h=HL;if(!e||!e.down||e.gone||e.st!=='board'||!h||!h.alive||!h.onGround)return false;const c=caCarrier(e);if(!c)return false;
  const side=dot([e.x-h.x,0,e.z-h.z],h.ax)>0?1:-1,[tx,tz]=doorPos(h,side),dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<1)return true;const sp=Math.min(d-.9>0?d-.9:0,(CA_SP-1.6)*dt);e.x+=dx/d*sp;e.z+=dz/d*sp;e.y=groundAt(e.x,e.z);
  if(!e.caDone&&e.m&&c.m){e.caDone=1;bond([e.m,c.m],CA_BOND);c.m.hist.push({d:CAR.day,k:'hist.carried',v:{name:mercName(e.m)}});CAR.caN=(CAR.caN||0)+1}return true}
{const um=updMerc;updMerc=function(e,dt){const r=um(e,dt);if(e&&e.down&&!e.gone&&e.st==='board')caStep(e,dt);return r}}
