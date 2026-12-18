// Round 726: drought. Now and then the rain stops over one part of the valley. Every town near it pays more for food and fuel, and each dry day costs it a little prosperity. Sell parts and fuel in a dry town to sink a deeper well there: that town's prices come back down, it recovers some prosperity, and its owner remembers who did it.
const TDR_CH=.03,TDR_GAP=25,TDR_LEN=14,TDR_R=7000,TDR_K={food:1.3,fuel:1.2},TDR_NEED={parts:3,fuel:2};
function tdrOf(){return CAR&&CAR.tdr||null}
function tdrHit(sid){const D=tdrOf();const w=D&&D.t[sid];return !!(w&&!w.ok)}
function tdrStart(sid,r){if(!CAR||CAR.tdr)return null;if((r===undefined?Math.random():r)>=TDR_CH)return null;if((CAR.day||0)<(CAR.tdrNext||0))return null;
  const T=towns().filter(s=>s.own&&FAC[s.own]);const c=sid?SITE[sid]:pick(T);if(!c||!T.includes(c))return null;
  const t={};for(const s of T)if(Math.hypot(s.x-c.x,s.z-c.z)<=TDR_R)t[s.id]={parts:0,fuel:0,ok:0};
  const D={c:c.id,day0:CAR.day||0,t};CAR.tdr=D;radio('ops','tdr.start',{place:siteName(c.id),count:Object.keys(t).length});return D}
function tdrLeft(sid){const D=tdrOf();const w=D&&D.t[sid];if(!w||w.ok)return null;return{parts:TDR_NEED.parts-w.parts,fuel:TDR_NEED.fuel-w.fuel}}
function tdrFill(sid,g,n){const w=tdrHit(sid)?CAR.tdr.t[sid]:null;if(!w||!TDR_NEED[g]||!(n>0))return 0;const k=Math.min(n,TDR_NEED[g]-w[g]);if(k<=0)return 0;w[g]+=k;
  if(w.parts>=TDR_NEED.parts&&w.fuel>=TDR_NEED.fuel){w.ok=1;const f=SITE[sid]&&SITE[sid].own;if(f&&FAC[f])addRep(f,3);tprAdd(sid,4);radio('ops','tdr.well',{place:siteName(sid)})}return k}
function tdrDay(r){if(!CAR)return 0;const D=tdrOf();const d=CAR.day||0;
  if(D){for(const k of Object.keys(D.t))if(!D.t[k].ok)tprAdd(k,-1);if(d-D.day0>=TDR_LEN){CAR.tdr=null;CAR.tdrNext=d+TDR_GAP;radio('ops','tdr.over',{place:siteName(D.c)});return -1}return 0}
  return tdrStart(undefined,r)?1:0}
{const mp0=midPrice;midPrice=function(s,g){const k=mp0.apply(this,arguments);return s&&TDR_K[g]&&tdrHit(s.id)?k*TDR_K[g]:k}}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&sold>0&&got>0)tdrFill(s.id,g,sold);return got}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tdrD===CAR.day)return;if(CAR.tdrD!==undefined)tdrDay();CAR.tdrD=CAR.day}}
function tdrHTML(sid){const D=tdrOf();if(!D)return'';const d=CAR.day||0,days=Math.max(0,D.day0+TDR_LEN-d);let h='<h3>'+th('tdr.title')+'</h3>';
  h+='<div class="item"><p>'+th('tdr.away',{place:siteName(D.c),count:Object.keys(D.t).length,days})+'</p>';
  const w=sid&&D.t[sid];if(w){const L=tdrLeft(sid);h+='<p class="small">'+(L?th('tdr.here',{parts:L.parts,fuel:L.fuel}):th('tdr.done'))+'</p>'}return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tdrHTML(G&&G.market?G.market.site:null)}
