// Round 747: neighbours. Every town keeps an eye on the town nearest to it. Do most of your trade in one and the other notices: if, over the past week, you have sold a lot more in a town's neighbour than in the town itself, the town feels passed over and its market charges you a little more. Trade fairly with both, a fair amount in each, and both give you a slightly better price.
const TRV_WK=7,TRV_MIN=1500,TRV_X=2,TRV_UP=1.04,TRV_FAIR=800,TRV_DN=.98;
function trvOf(sid){const s=SITE[sid];if(!s||s.type!=='town')return null;let best=null,bd=Infinity;for(const t of towns())if(t.id!==sid){const d=Math.hypot(t.x-s.x,t.z-s.z);if(d<bd||(d===bd&&t.id<best)){bd=d;best=t.id}}return best}
function trvSold(sid){const L=CAR&&CAR.trv&&CAR.trv[sid];if(!L)return 0;const d=CAR.day||0;let v=0;for(const e of L)if(d-e[0]<TRV_WK)v+=e[1];return v}
function trvAdd(sid,v){if(!CAR||!sid||!(v>0))return;CAR.trv=CAR.trv||{};const d=CAR.day||0;const L=(CAR.trv[sid]||[]).filter(e=>d-e[0]<TRV_WK);const last=L[L.length-1];if(last&&last[0]===d)last[1]+=v;else L.push([d,v]);CAR.trv[sid]=L}
function trvMood(sid){const r=trvOf(sid);if(!r)return'none';const a=trvSold(r),b=trvSold(sid);if(a>=TRV_MIN&&a>=TRV_X*b)return'snub';if(a>=TRV_FAIR&&b>=TRV_FAIR)return'fair';return'none'}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);if(!s||!s.id||!CAR||!CAR.trv||s.type!=='town')return k;const m=trvMood(s.id);return m==='snub'?k*TRV_UP:m==='fair'?k*TRV_DN:k}}
{const sg0=sellGood;sellGood=function(s){const got=sg0.apply(this,arguments);if(s&&s.id&&s.type==='town'&&got>0)trvAdd(s.id,got);return got}}
function trvDay(){if(!CAR)return 0;CAR.trvJ=CAR.trvJ||{};let n=0;for(const s of towns()){if(!s.own||!FAC[s.own])continue;const snub=trvMood(s.id)==='snub';
  if(snub&&!CAR.trvJ[s.id]){CAR.trvJ[s.id]=1;n++;radio('ops','trv.snub_radio',{place:siteName(s.id),other:siteName(trvOf(s.id))})}else if(!snub&&CAR.trvJ[s.id])delete CAR.trvJ[s.id]}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.trvD===CAR.day)return;if(CAR.trvD!==undefined)trvDay();CAR.trvD=CAR.day}}
function trvHTML(sid){if(!CAR||!sid||!SITE[sid]||SITE[sid].type!=='town')return'';const r=trvOf(sid);if(!r)return'';
  const m=trvMood(sid);let h='<h3>'+th('trv.title')+'</h3><div class="item"><p class="small">'+th('trv.line',{other:siteName(r)})+'</p>';
  h+='<p>'+th('trv.week',{here:nf(trvSold(sid)),there:nf(trvSold(r)),other:siteName(r)})+'</p>';
  h+='<p class="small">'+th('trv.'+m)+'</p>';return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+trvHTML(G&&G.market?G.market.site:null)}
