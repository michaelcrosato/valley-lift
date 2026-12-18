// Round 725: rebuilding. A town that changes hands in the fighting is left battered: its prosperity falls, and timber and spare parts are wanted badly, so they sell high there. Bring in what it needs to rebuild and the new owner thanks you, the town recovers faster, and its builders remember who helped. Leave it be and it limps along and patches itself up slowly. Three battered towns at most at one time.
const TRC_MAX=3,TRC_LEN=20,TRC_K=1.4,TRC_NEED={timber:12,parts:4};
function trcOf(){if(!CAR)return null;return CAR.trc||(CAR.trc={})}
function trcStart(sid){const R=trcOf(),s=SITE[sid];if(!R||!s||s.type!=='town'||R[sid]||Object.keys(R).length>=TRC_MAX)return null;
  const D={need:Object.assign({},TRC_NEED),got:{},day0:CAR.day||0};R[sid]=D;tprAdd(sid,-10);radio('ops','trc.start',{place:siteName(sid)});return D}
function trcLeft(sid){const R=trcOf();const D=R&&R[sid];if(!D)return 0;let n=0;for(const g of Object.keys(D.need))n+=Math.max(0,D.need[g]-(D.got[g]||0));return n}
function trcFill(sid,g,n){const R=trcOf();const D=R&&R[sid];if(!D||!D.need[g]||!(n>0))return 0;const u=Math.min(n,D.need[g]-(D.got[g]||0));if(u<=0)return 0;D.got[g]=(D.got[g]||0)+u;
  if(!trcLeft(sid)){delete R[sid];const f=SITE[sid].own;if(f&&FAC[f])addRep(f,4);tprAdd(sid,10);radio('ops','trc.done',{place:siteName(sid)})}return u}
function trcDay(){const R=trcOf();if(!R)return 0;const d=CAR.day||0;let n=0;for(const sid of Object.keys(R)){if(d-R[sid].day0<TRC_LEN)continue;delete R[sid];radio('ops','trc.slow',{place:siteName(sid)});n++}return n}
{const mp0=midPrice;midPrice=function(s,g){const k=mp0.apply(this,arguments);const R=CAR&&CAR.trc;return R&&s&&R[s.id]&&TRC_NEED[g]?k*TRC_K:k}}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&sold>0&&got>0)trcFill(s.id,g,sold);return got}}
{const so0=setOwner;setOwner=function(s,f,why){const id=s&&s.id||s,was=SITE[id]&&SITE[id].own;const r=so0.apply(this,arguments);if(SITE[id]&&was&&SITE[id].own!==was)trcStart(id);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.trcD===CAR.day)return;if(CAR.trcD!==undefined)trcDay();CAR.trcD=CAR.day}}
function trcHTML(sid){const R=trcOf();if(!R||!Object.keys(R).length)return'';const d=CAR.day||0;let h='<h3>'+th('trc.title')+'</h3>';
  for(const k of Object.keys(R)){const D=R[k],v={place:siteName(k),timber:Math.max(0,D.need.timber-(D.got.timber||0)),parts:Math.max(0,D.need.parts-(D.got.parts||0)),days:Math.max(0,D.day0+TRC_LEN-d)};
    h+='<div class="item"><p>'+th(k===sid?'trc.here':'trc.line',v)+'</p></div>'}return h}
{const mk0=TAB.market;TAB.market=()=>mk0()+trcHTML(G&&G.market?G.market.site:null)}
