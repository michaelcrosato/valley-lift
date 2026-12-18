// Round 738: barter. Towns that have fallen on hard times are short of coin, not of goods. In a town whose prosperity is low, the market offers a straight swap: a few crates of what it needs most for its own produce, at a better rate than cash would get you. One swap every five days per town, and the town remembers who helped.
const TBX_PROS=45,TBX_N=4,TBX_RATE=1.2,TBX_GAP=5;
function tbxPoor(sid){const s=SITE[sid];return!!(s&&s.type==='town'&&s.own&&FAC[s.own]&&tprOf(sid)<TBX_PROS)}
function tbxLeft(sid){const L=CAR&&CAR.tbx&&CAR.tbx[sid];return L!==undefined&&(CAR.day||0)-L<TBX_GAP?TBX_GAP-((CAR.day||0)-L):0}
function tbxOf(sid){if(!CAR||!tbxPoor(sid))return null;const s=SITE[sid],legal=GOOD_ORDER.filter(g=>!GOODS[g].ill&&tradeOK(s,g));if(legal.length<2)return null;
  let give=tlcOf(sid);if(!give||legal.indexOf(give)<0){const q=stock(s);give=legal.slice().sort((a,b)=>(q[b]||0)-(q[a]||0))[0]}
  const want=legal.filter(g=>g!==give).sort((a,b)=>needOf(s.own,b)-needOf(s.own,a)||GOODS[b].p-GOODS[a].p)[0];if(!want)return null;
  const m=Math.max(1,Math.round(TBX_N*midPrice(s,want)*TBX_RATE/Math.max(1,midPrice(s,give))));return{want,give,n:TBX_N,m}}
function tbxRoom(o){return holdN()-o.n+o.m<=holdCap()}
function tbxCan(sid){const o=tbxOf(sid);return!!(o&&!tbxLeft(sid)&&(holdOf()[o.want]||0)>=o.n&&tbxRoom(o))}
function tbxDo(sid){if(!tbxCan(sid))return false;const o=tbxOf(sid),s=SITE[sid];addHold(o.want,-o.n);addHold(o.give,o.m);CAR.tbx=CAR.tbx||{};CAR.tbx[sid]=CAR.day||0;
  addRep(s.own,1);tprAdd(sid,1);radio('ops','tbx.done',{n:o.n,want:goodName(o.want),m:o.m,give:goodName(o.give),place:siteName(sid)});return true}
function tbxHTML(sid){if(!CAR||!sid||!tbxPoor(sid))return'';const o=tbxOf(sid);if(!o)return'';let h='<h3>'+th('tbx.title')+'</h3><div class="item"><p class="small">'+th('tbx.line')+'</p>';
  const left=tbxLeft(sid);if(left)return h+'<p class="small">'+th('tbx.wait',{days:left})+'</p></div>';
  h+='<p>'+th('tbx.offer',{n:o.n,want:goodName(o.want),m:o.m,give:goodName(o.give)})+'</p>';
  const have=holdOf()[o.want]||0;if(have<o.n)h+='<p class="small">'+th('tbx.short',{have})+'</p>';else if(!tbxRoom(o))h+='<p class="small">'+th('tbx.full')+'</p>';
  return h+B(th('tbx.go'),()=>{tbxDo(sid);renderUI()},{k:'tbxg',off:!tbxCan(sid)})+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tbxHTML(G&&G.market?G.market.site:null)}
