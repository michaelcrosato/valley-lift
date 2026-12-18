// Round 742: market days. Each town holds a market one day in every seven. On market day the stalls are full (half as much again of everything on offer) and traders deal more kindly, so you buy a little cheaper and sell a little dearer. Sell a good haul there on the day and the town does well out of it too. The market page says when the next one is.
const TMD_WEEK=7,TMD_STOCK=1.5,TMD_K=.95,TMD_HAUL=10,TMD_PROS=1;
function tmdDay(sid){const s=SITE[sid];if(!s||s.type!=='town')return-1;const h=hash2((s.x|0)*7+3,(s.z|0)*11+5);return Math.floor(Math.abs(h)*TMD_WEEK)%TMD_WEEK}
function tmdIn(sid){const d=tmdDay(sid);if(d<0||!CAR)return-1;return((d-((CAR.day||0)%TMD_WEEK))%TMD_WEEK+TMD_WEEK)%TMD_WEEK}
function tmdToday(sid){return tmdIn(sid)===0}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);return s&&s.id&&CAR&&tmdToday(s.id)?k*TMD_K:k}}
{const st0=stock;stock=function(s){const q=st0.apply(this,arguments);const k=CAR&&CAR.stk&&CAR.stk[s.id];if(k&&k.tmdD!==k.day&&tmdToday(s.id)){k.tmdD=k.day;for(const g in q)q[g]=Math.round(q[g]*TMD_STOCK)}return q}}
function tmdSold(s,n){if(!CAR||!s||!tmdToday(s.id)||n<=0)return false;const M=CAR.tmd=CAR.tmd||{};const r=M[s.id]&&M[s.id].day===CAR.day?M[s.id]:(M[s.id]={day:CAR.day,n:0,done:false});r.n+=n;
  if(!r.done&&r.n>=TMD_HAUL){r.done=true;tprAdd(s.id,TMD_PROS);radio('ops','tmd.haul',{place:siteName(s.id)});return true}return false}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&sold>0&&got>0)tmdSold(s,sold);return got}}
function tmdHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town')return'';const n=tmdIn(sid);if(n<0)return'';
  let h='<h3>'+th('tmd.title')+'</h3><div class="item">';
  if(n===0){const r=CAR.tmd&&CAR.tmd[sid];h+='<p>'+th('tmd.today')+'</p><p class="small">'+th(r&&r.day===CAR.day&&r.done?'tmd.done':'tmd.haul_line',{n:TMD_HAUL})+'</p>'}
  else h+='<p class="small">'+th(n===1?'tmd.tomorrow':'tmd.next',{days:n})+'</p>';
  return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tmdHTML(G&&G.market?G.market.site:null)}
