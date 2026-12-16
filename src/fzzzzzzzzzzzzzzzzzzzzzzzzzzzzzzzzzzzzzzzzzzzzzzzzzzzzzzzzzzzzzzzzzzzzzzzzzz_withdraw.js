// ---------------------------------------------------------------- falling back: a rifleman who's badly hurt stops shooting and limps back to the middle of the outpost, unless fire has them pinned where they are. A wounded enemy out of the fight is one you can choose to let go
const WD_HP=5,WD_SP=2.2,WD_IN=12;
function wdStep(e,dt){if(!G||!e||e.k!=='inf'||!(e.hp>0)||e.hp>WD_HP||e.sn||e.raid!==undefined||e.wdDone)return false;const s=e.site&&SITE[e.site];if(!s)return false;
  if((e.sup||0)>=SUP_PIN)return false;const dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz);if(d<WD_IN){e.wdDone=1;e.run=false;return false}
  const sp=Math.min(d,WD_SP*dt);e.x+=dx/d*sp;e.z+=dz/d*sp;e.y=terrH(e.x,e.z);e.ry=Math.atan2(-dx,-dz);e.run=true;e.ph=(e.ph||0)+dt*6;e.cd=Math.max(e.cd||0,1);e.burstN=0;
  if(!e.wdSaid){e.wdSaid=1;if(CAR&&CAR.wdD!==CAR.day&&e.seen){CAR.wdD=CAR.day;radio('pilot','pilot.withdraw')}}return true}
function updWithdraw(dt){if(!G||state!=='play')return;for(const e of G.ents)if(e.k==='inf'&&e.hp>0&&e.hp<=WD_HP)wdStep(e,dt)}
// giving up: a wounded rifleman with your people closing in drops the rifle and puts their hands up. Land and pick them up like any other prisoner
const WD_GIVE=25;
function wdGive(e){if(!G||!CAR||!e||e.k!=='inf'||!(e.hp>0)||e.hp>WD_HP||e.surr||e.sn||!e.fac||!FAC[e.fac]||e.fac==='you'||e.fac==='relief')return false;
  if(!G.ents.some(o=>o.k==='merc'&&!o.down&&o.hp>0&&!o.gone&&Math.hypot(o.x-e.x,o.z-e.z)<WD_GIVE))return false;
  e.surr={n1:pick(NAMES1),n2:pick(NAMES2),lvl:Math.max(1,CAR.pilot.lvl-1+(Math.random()*3|0))};e.hp=0;e.run=false;CAR.wdG=(CAR.wdG||0)+1;
  if(!(G.surrT>0)){G.surrT=40;radio('ops','ops.wd_give',{fac:facName(e.fac)})}return true}
{const uw=updWithdraw;updWithdraw=function(dt){uw(dt);if(!G||state!=='play')return;for(const e of G.ents)if(e.k==='inf'&&e.hp>0&&e.hp<=WD_HP)wdGive(e)}}
