// Round 714: prosperity. Every town now has a measure of how well it is doing. Bring food and medicine and it recovers; trade there at all and it picks up a little; fill its delivery orders and it thrives. Fighting that changes who holds a town knocks it back hard. A thriving town charges and pays a little more for everything. A struggling one pays well for food and medicine and little for anything else. Left alone, every town drifts back toward ordinary.
const TPR_HI=70,TPR_LO=30;
function tprOf(sid){return CAR&&CAR.tpr&&CAR.tpr[sid]!==undefined?CAR.tpr[sid]:50}
function tprAdd(sid,n){if(!CAR||!sid||!SITE[sid]||!n)return tprOf(sid);CAR.tpr=CAR.tpr||{};const a=tprOf(sid),b=clamp(a+n,0,100);CAR.tpr[sid]=b;
  if(a<TPR_HI&&b>=TPR_HI)radio('ops','tpr.thrive',{place:siteName(sid)});else if(a>TPR_LO&&b<=TPR_LO)radio('ops','tpr.slump',{place:siteName(sid)});return b}
function tprState(sid){const p=tprOf(sid);return p>=TPR_HI?'hi':p<=TPR_LO?'lo':'mid'}
function tprK(sid,g){const st=tprState(sid);if(st==='hi')return 1.08;if(st==='lo')return g==='food'||g==='meds'?1.15:.9;return 1}
function tprDay(){if(!CAR||!CAR.tpr)return 0;let n=0;for(const sid in CAR.tpr){const p=CAR.tpr[sid];if(p===50)continue;CAR.tpr[sid]=p>50?Math.max(50,p-1):Math.min(50,p+1);n++}return n}
{const mp0=midPrice;midPrice=function(s,g){const k=mp0.apply(this,arguments);return s&&s.id&&CAR&&CAR.tpr&&CAR.tpr[s.id]!==undefined?k*tprK(s.id,g):k}}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&got>0&&sold>0)tprAdd(s.id,sold*(g==='food'||g==='meds'?.6:.2));return got}}
{const tf0=tdoFill;tdoFill=function(sid){const d=tf0.apply(this,arguments);if(d>0)tprAdd(sid,4*d);return d}}
{const so0=setOwner;setOwner=function(s,f){const was=s&&s.own;const r=so0.apply(this,arguments);if(s&&s.id&&was&&was!==s.own&&s.type==='town')tprAdd(s.id,-15);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tprD===CAR.day)return;if(CAR.tprD!==undefined)tprDay();CAR.tprD=CAR.day}}
function tprHTML(sid){if(!CAR||!sid||!SITE[sid])return'';return'<p class="small">'+th('tpr.here_'+tprState(sid),{place:siteName(sid),n:Math.round(tprOf(sid))})+'</p>'}
{const mk0=TAB.market;TAB.market=()=>{const h=mk0();return G&&G.market&&G.market.site?h+tprHTML(G.market.site):h}}
