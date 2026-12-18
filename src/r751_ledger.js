// Round 751: the trade ledger. Every crate you buy or sell at a market now goes into a ledger kept for the past two weeks. The market page shows, good by good, what you bought, what you sold and what you made or lost on it, along with your best sale. It is a plain record: it changes no prices, but it tells you which trades are paying and which only feel like they are.
const TLG_DAYS=14,TLG_MAX=400;
function tlgLog(){if(!CAR)return[];const d=CAR.day||0;CAR.tlg=(CAR.tlg||[]).filter(e=>d-e[0]<TLG_DAYS);if(CAR.tlg.length>TLG_MAX)CAR.tlg=CAR.tlg.slice(-TLG_MAX);return CAR.tlg}
function tlgAdd(k,sid,g,n,cr){if(!CAR||!sid||!g||!(n>0)||!(cr>=0))return;const L=tlgLog();L.push([CAR.day||0,sid,g,n,Math.round(cr),k])}
function tlgSum(){const S={};for(const e of tlgLog()){const g=e[2],r=S[g]||(S[g]={bn:0,bc:0,sn:0,sc:0});if(e[5]==='b'){r.bn+=e[3];r.bc+=e[4]}else{r.sn+=e[3];r.sc+=e[4]}}
  for(const g in S)S[g].net=S[g].sc-S[g].bc;return S}
function tlgNet(){const S=tlgSum();let n=0;for(const g in S)n+=S[g].net;return n}
function tlgBest(){let b=null;for(const e of tlgLog())if(e[5]==='s'&&(!b||e[4]>b[4]))b=e;return b}
{const bg0=buyGood;buyGood=function(s,g){const c0=CAR?CAR.cr:0;const r=bg0.apply(this,arguments);if(s&&s.id&&r>0)tlgAdd('b',s.id,g,r,c0-CAR.cr);return r}}
{const sg0=sellGood;sellGood=function(s,g,n){const have=CAR?holdOf()[g]||0:0;const got=sg0.apply(this,arguments);if(s&&s.id&&got>0)tlgAdd('s',s.id,g,Math.max(0,have-(holdOf()[g]||0)),got);return got}}
function tlgHTML(){if(!CAR)return'';const S=tlgSum(),gs=GOOD_ORDER.filter(g=>S[g]);if(!gs.length)return'';
  let h='<h3>'+th('tlg.title')+'</h3><div class="item"><p class="small">'+th('tlg.line',{days:TLG_DAYS})+'</p>';
  for(const g of gs){const r=S[g];h+='<p class="small">'+th('tlg.row',{good:goodName(g),bn:r.bn,bc:nf(r.bc),sn:r.sn,sc:nf(r.sc),net:nf(r.net)})+'</p>'}
  h+='<p>'+th('tlg.total',{net:nf(tlgNet())})+'</p>';const b=tlgBest();if(b)h+='<p class="small">'+th('tlg.best',{n:b[3],good:goodName(b[2]),place:siteName(b[1]),cr:nf(b[4])})+'</p>';
  return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tlgHTML()}
