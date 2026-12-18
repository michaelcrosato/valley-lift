// Round 728: unrest. Hard times make a town angry. Each day a poor town grows more restless, and a town still rebuilding after a change of owner grows restless faster. When the anger boils over, the town riots for a few days: prices jump, the town loses prosperity, and the faction that holds it is weakened. Selling food and meds in a restless town calms it, and a big enough delivery during a riot ends it, which the owner is grateful for.
const TUR_POOR=35,TUR_MAX=10,TUR_LEN=3,TUR_K=1.25,TUR_CALM=8;
function turOf(){if(!CAR)return null;CAR.tur=CAR.tur||{u:{},r:{}};return CAR.tur}
function turU(sid){const U=CAR&&CAR.tur;return U&&U.u[sid]||0}
function turRiot(sid){const U=CAR&&CAR.tur;return !!(U&&U.r[sid]>(CAR.day||0))}
function turLevel(sid){if(turRiot(sid))return'riot';const u=turU(sid);return u<3?'calm':u<6?'uneasy':'angry'}
function turStart(sid){const U=turOf();if(!U||turRiot(sid))return false;const s=SITE[sid];U.r[sid]=(CAR.day||0)+TUR_LEN;U.u[sid]=4;tprAdd(sid,-6);
  const f=s&&s.own;if(f&&CAR.fac&&CAR.fac[f]&&CAR.fac[f].str!==undefined)CAR.fac[f].str=clamp(CAR.fac[f].str-3,5,95);radio('ops','tur.riot_r',{place:siteName(sid)});return true}
function turDay(){const U=turOf();if(!U)return 0;const d=CAR.day||0;let n=0;for(const k of Object.keys(U.r))if(U.r[k]<=d)delete U.r[k];
  for(const s of towns()){if(!s.own||!FAC[s.own]||turRiot(s.id))continue;const tp=tprOf(s.id);let u=U.u[s.id]||0;
    if(tp<TUR_POOR)u+=(TUR_POOR-tp)/15;else u-=.5;if(CAR.trc&&CAR.trc[s.id])u+=.5;u=Math.max(0,u);
    if(u>0)U.u[s.id]=u;else delete U.u[s.id];if(u>=TUR_MAX&&turStart(s.id))n++}return n}
function turFeed(sid,g,n){if(!(n>0)||(g!=='food'&&g!=='meds'))return 0;const U=turOf();if(!U)return 0;
  if(turRiot(sid)){if(n<TUR_CALM)return 0;delete U.r[sid];U.u[sid]=0;const f=SITE[sid]&&SITE[sid].own;if(f&&FAC[f])addRep(f,2);radio('ops','tur.calm',{place:siteName(sid)});return 2}
  const u=U.u[sid]||0;if(!u)return 0;U.u[sid]=Math.max(0,u-.3*n);return 1}
{const mp0=midPrice;midPrice=function(s,g){const k=mp0.apply(this,arguments);return s&&turRiot(s.id)?k*TUR_K:k}}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&sold>0&&got>0)turFeed(s.id,g,sold);return got}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.turD===CAR.day)return;if(CAR.turD!==undefined)turDay();CAR.turD=CAR.day}}
function turHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town'||!s.own||!FAC[s.own])return'';const L=turLevel(sid);if(L==='calm')return'';
  return'<h3>'+th('tur.title')+'</h3><div class="item"><p>'+th('tur.'+L,{count:TUR_CALM})+'</p></div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+turHTML(G&&G.market?G.market.site:null)}
