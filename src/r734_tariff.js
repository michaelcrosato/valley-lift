// Round 734: tariffs and trade licences. Each faction takes a cut when an outside trader sells in its towns: nothing from traders it likes, a little from strangers, and twice that from traders it dislikes. Guild members pay half. Buy a faction's trade licence and you pay no tariff in its towns for a month, and the faction thinks a little better of you for it.
const TTF_LO=.05,TTF_HI=.1,TTF_LIKE=20,TTF_LIC=250,TTF_LEN=30;
function ttfLic(f){const L=CAR&&CAR.ttf;return L&&L[f]>(CAR.day||0)?L[f]-(CAR.day||0):0}
function ttfRate(sid){const s=sid&&SITE[sid];if(!CAR||!s||!s.own||s.own==='you'||!FAC[s.own]||ttfLic(s.own))return 0;const rep=CAR.fac&&CAR.fac[s.own]?CAR.fac[s.own].rep:0;
  let r=rep>=TTF_LIKE?0:rep>=-TTF_LIKE?TTF_LO:TTF_HI;if(r&&typeof tgdOf==='function'&&tgdOf())r/=2;return r}
function ttfCut(sid,got){const r=ttfRate(sid);if(!r||!(got>0))return 0;const c=Math.round(got*r);if(c>0)money(-c);return c}
function ttfBuy(f){if(!CAR||!FAC[f]||f==='you'||!canPay(TTF_LIC))return false;money(-TTF_LIC);CAR.ttf=CAR.ttf||{};const d=CAR.day||0;CAR.ttf[f]=Math.max(CAR.ttf[f]||0,d)+TTF_LEN;addRep(f,1);return true}
{const sg0=sellGood;sellGood=function(s,g,n){const got=sg0.apply(this,arguments);if(s&&got>0)ttfCut(s.id,got);return got}}
function ttfHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||!s.own||s.own==='you'||!FAC[s.own])return'';const f=s.own,r=ttfRate(sid),lic=ttfLic(f);let h='<h3>'+th('ttf.title')+'</h3><div class="item">';
  h+='<p>'+(lic?th('ttf.lic',{fac:facName(f),days:lic}):r?th('ttf.rate',{fac:facName(f),pct:Math.round(r*100)}):th('ttf.free',{fac:facName(f)}))+'</p>';
  if(!lic)h+=B(th('ttf.buy',{cr:TTF_LIC,days:TTF_LEN}),()=>{ttfBuy(f);renderUI()},{k:'ttfb',off:!canPay(TTF_LIC)});return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+ttfHTML(G&&G.market?G.market.site:null)}
