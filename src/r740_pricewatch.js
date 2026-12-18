// Round 740: price watches. Ask a market to send word when its price moves your way. A sell watch fires when what you'd get for a good climbs a sixth above today's price; a buy watch fires when the cost falls a sixth below. The radio tells you the day it happens, wherever you are. Up to five watches at once, and each one lapses after three weeks.
const TPW_UP=1.15,TPW_DOWN=.85,TPW_MAX=5,TPW_LEN=21;
function tpwList(){if(!CAR)return[];CAR.tpw=CAR.tpw||[];return CAR.tpw}
function tpwNow(w){const s=SITE[w.sid];return s?(w.k==='sell'?sellPrice(s,w.g):buyPrice(s,w.g)):0}
function tpwHas(sid,g,k){return tpwList().some(w=>w.sid===sid&&w.g===g&&w.k===k)}
function tpwAdd(sid,g,k){const s=SITE[sid];if(!CAR||!s||s.type!=='town'||!GOODS[g]||!tradeOK(s,g)||(k!=='sell'&&k!=='buy'))return null;const L=tpwList();if(L.length>=TPW_MAX||tpwHas(sid,g,k))return null;
  const p=k==='sell'?sellPrice(s,g):buyPrice(s,g),w={sid,g,k,at:Math.max(1,Math.round(p*(k==='sell'?TPW_UP:TPW_DOWN))),day:CAR.day||0};L.push(w);return w}
function tpwDrop(sid,g,k){if(!CAR||!CAR.tpw)return false;const n=CAR.tpw.length;CAR.tpw=CAR.tpw.filter(w=>!(w.sid===sid&&(g===undefined||w.g===g)&&(k===undefined||w.k===k)));return CAR.tpw.length<n}
function tpwHit(w){const p=tpwNow(w);return w.k==='sell'?p>=w.at:p>0&&p<=w.at}
function tpwDay(){const L=tpwList(),d=CAR.day||0,hits=[],keep=[];for(const w of L){if(!SITE[w.sid])continue;if(tpwHit(w)){hits.push(w);radio('ops',w.k==='sell'?'tpw.hit_sell':'tpw.hit_buy',{good:goodName(w.g),place:siteName(w.sid),cr:tpwNow(w)});continue}
  if(d-w.day>=TPW_LEN){radio('ops','tpw.lapsed',{good:goodName(w.g),place:siteName(w.sid)});continue}keep.push(w)}CAR.tpw=keep;return hits}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tpwD===CAR.day)return;if(CAR.tpwD!==undefined)tpwDay();CAR.tpwD=CAR.day}}
function tpwHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town')return'';const L=tpwList();let h='<h3>'+th('tpw.title')+'</h3><div class="item"><p class="small">'+th('tpw.line',{max:TPW_MAX,days:TPW_LEN})+'</p>';
  for(const w of L)h+='<p class="small">'+th(w.k==='sell'?'tpw.row_sell':'tpw.row_buy',{good:goodName(w.g),place:siteName(w.sid),cr:w.at})+'</p>';
  const full=L.length>=TPW_MAX,H=holdOf();let i=0;
  for(const g of GOOD_ORDER){if(!(H[g]>0)||!tradeOK(s,g)||tpwHas(sid,g,'sell'))continue;h+=B(th('tpw.add_sell',{good:goodName(g),cr:Math.round(sellPrice(s,g)*TPW_UP)}),()=>{tpwAdd(sid,g,'sell');renderUI()},{k:'tpws'+(i++),off:full})}
  const c=tlcOf(sid);if(c&&tradeOK(s,c)&&!tpwHas(sid,c,'buy'))h+=B(th('tpw.add_buy',{good:goodName(c),cr:Math.max(1,Math.round(buyPrice(s,c)*TPW_DOWN))}),()=>{tpwAdd(sid,c,'buy');renderUI()},{k:'tpwb',off:full});
  if(L.some(w=>w.sid===sid))h+=B(th('tpw.clear'),()=>{tpwDrop(sid);renderUI()},{k:'tpwc'});
  return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tpwHTML(G&&G.market?G.market.site:null)}
