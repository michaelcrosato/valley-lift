// Round 722: the traders' guild. Pay to join the guild and its members give you better prices in every town, more as you rise from member to journeyman to master by the goods you trade. Dues come every week; miss them and you're out. The guild frowns on guns and spirits: sell them and a member may report you, which costs a fine, and a second report costs you your place.
const TGD_JOIN=200,TGD_DUES=40,TGD_WEEK=7,TGD_K=.02,TGD_XP=[0,0,10000,30000],TGD_SEEN=.15;
function tgdOf(){return CAR&&CAR.tgd||null}
function tgdRank(){const T=tgdOf();return T?T.rank:0}
function tgdJoin(){if(!CAR||tgdRank()>0||!canPay(TGD_JOIN))return false;money(-TGD_JOIN);CAR.tgd={rank:1,xp:0,due:(CAR.day||0)+TGD_WEEK,strikes:0};radio('ops','tgd.joined',{cr:TGD_DUES});return true}
function tgdLeave(why){if(!tgdOf())return false;CAR.tgd=null;radio('ops',why==='dues'?'tgd.lapsed':why==='rules'?'tgd.expelled':'tgd.left');return true}
function tgdGain(v){const T=tgdOf();if(!T||!(v>0))return 0;T.xp+=v;while(T.rank<3&&T.xp>=TGD_XP[T.rank+1]){T.rank++;radio('ops','tgd.rank_'+T.rank)}return T.rank}
function tgdIll(n,r){const T=tgdOf();if(!T||!(n>0))return 0;if((r===undefined?Math.random():r)>=TGD_SEEN)return 0;T.strikes++;
  if(T.strikes>=2){tgdLeave('rules');return 2}const fine=100*T.rank;if(canPay(fine))money(-fine);radio('ops','tgd.fined',{cr:fine});return 1}
function tgdDay(){const T=tgdOf();if(!T)return 0;const d=CAR.day||0;if(d<T.due)return 0;if(!canPay(TGD_DUES)){tgdLeave('dues');return -1}money(-TGD_DUES);T.due=d+TGD_WEEK;return 1}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);const r=tgdRank();return r?k*(1-TGD_K*r):k}}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&sold>0&&got>0&&GOODS[g]){if(GOODS[g].ill)tgdIll(sold);else tgdGain(sold*GOODS[g].p)}return got}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tgdD===CAR.day)return;if(CAR.tgdD!==undefined)tgdDay();CAR.tgdD=CAR.day}}
function tgdHTML(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town')return'';const T=tgdOf();let h='<h3>'+th('tgd.title')+'</h3><div class="item">';
  if(!T)h+='<p>'+th('tgd.offer',{cr:TGD_JOIN,dues:TGD_DUES,pct:Math.round(TGD_K*100)})+'</p><div class="row">'+B(th('tgd.join',{cr:TGD_JOIN}),()=>{tgdJoin();renderUI()},{k:'tgdj',off:!canPay(TGD_JOIN)})+'</div>';
  else{const nx=TGD_XP[T.rank+1];h+='<p>'+th('tgd.rank',{rank:th('tgd.r'+T.rank),pct:Math.round(TGD_K*100*T.rank),days:Math.max(0,T.due-(CAR.day||0)),cr:TGD_DUES})+'</p>';
    if(nx)h+='<p>'+th('tgd.next',{cr:nf(Math.max(0,nx-T.xp))})+'</p>';if(T.strikes)h+='<p>'+th('tgd.warned')+'</p>';
    h+='<div class="row">'+B(th('tgd.leave'),()=>{tgdLeave();renderUI()},{k:'tgdl'})+'</div>'}
  return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tgdHTML(G&&G.market?G.market.site:null)}
