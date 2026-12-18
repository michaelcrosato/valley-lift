// Round 727: the town fund. Any town will take a gift for its fund. Each gift of 500 cr lifts the town's prosperity and earns a little goodwill with its owner, though a town can only make use of so much money in a month. Give enough over time and the town raises a statue of you, and its traders give you a slightly better price. If the town changes hands, new owners who don't like you may pull the statue down.
const TPN_GIFT=500,TPN_PAT=3000,TPN_K=.97,TPN_WIN=30,TPN_GAIN=[3,2,1,0],TPN_KEEP=20;
function tpnOf(sid){const T=CAR&&CAR.tpn;return T&&T[sid]||null}
function tpnNext(sid){const P=tpnOf(sid),d=CAR&&CAR.day||0;const n=P?P.win.filter(x=>x>d-TPN_WIN).length:0;return TPN_GAIN[Math.min(n,TPN_GAIN.length-1)]}
function tpnGive(sid){const s=SITE[sid];if(!CAR||!s||s.type!=='town'||!s.own)return'no';if(!canPay(TPN_GIFT))return'poor';const d=CAR.day||0;
  CAR.tpn=CAR.tpn||{};const P=CAR.tpn[sid]=CAR.tpn[sid]||{tot:0,win:[],pat:0};const g=tpnNext(sid);P.win=P.win.filter(x=>x>d-TPN_WIN);P.win.push(d);
  money(-TPN_GIFT);if(g)tprAdd(sid,g);if(FAC[s.own])addRep(s.own,1);P.tot+=TPN_GIFT;
  if(!P.pat&&P.tot>=TPN_PAT){P.pat=1;radio('ops','tpn.statue',{place:siteName(sid)})}return''}
function tpnTurn(sid,f,r){const P=tpnOf(sid);if(!P||!P.pat)return 0;const rep=CAR.fac&&CAR.fac[f]?CAR.fac[f].rep:0;
  if(f==='you'||rep>=TPN_KEEP||(r===undefined?Math.random():r)>=.5){radio('ops','tpn.kept',{place:siteName(sid)});return 1}
  P.pat=0;P.tot=0;radio('ops','tpn.torn',{place:siteName(sid)});return -1}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);const P=s&&s.id&&tpnOf(s.id);return P&&P.pat?k*TPN_K:k}}
{const so0=setOwner;setOwner=function(s,f,why){const id=s&&s.id||s,was=SITE[id]&&SITE[id].own;const r=so0.apply(this,arguments);const now=SITE[id]&&SITE[id].own;if(was&&now&&now!==was)tpnTurn(id,now);return r}}
function tpnHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town'||!s.own)return'';const P=tpnOf(sid),n=tpnNext(sid);let h='<h3>'+th('tpn.title')+'</h3><div class="item">';
  if(P&&P.pat)h+='<p>'+th('tpn.pat')+'</p>';
  h+='<p class="small">'+th(n?'tpn.line':'tpn.full',{cr:nf(P?P.tot:0),place:siteName(sid),count:n})+'</p>';
  return h+B(th('tpn.give',{cr:TPN_GIFT}),()=>{tpnGive(sid);renderUI()},{k:'tpng',off:!canPay(TPN_GIFT)})+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tpnHTML(G&&G.market?G.market.site:null)}
