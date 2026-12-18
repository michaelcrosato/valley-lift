// Round 716: famine. Now and then the harvest fails at a town. Food there costs half again as much, and each day of hunger eats into the town's prosperity. Sell food there to break it: every crate counts. Bring in enough in time and the owner and the Relief remember it, and the town gives you better prices for a month. Let it run its course and the town is left much poorer.
const TFM_CH=.04,TFM_GAP=20,TFM_LEN=15,TFM_K=1.5,TFM_THX=30,TFM_THXK=.05;
function tfmOf(){return CAR&&CAR.tfm||null}
function tfmThx(sid){const T=CAR&&CAR.tfmThx;return T&&T[sid]>(CAR.day||0)?T[sid]-(CAR.day||0):0}
function tfmStart(sid,r){if(!CAR||CAR.tfm)return null;if((r===undefined?Math.random():r)>=TFM_CH)return null;if((CAR.day||0)<(CAR.tfmNext||0))return null;
  const T=towns().filter(s=>s.own&&s.own!=='you'&&FAC[s.own]);const s=sid?SITE[sid]:pick(T);if(!s||!T.includes(s))return null;
  const F={s:s.id,need:15+Math.floor(Math.random()*11),got:0,day0:CAR.day||0};CAR.tfm=F;radio('ops','tfm.start',{place:siteName(s.id),count:F.need});return F}
function tfmEnd(ok){const F=tfmOf();if(!F)return false;const d=CAR.day||0;CAR.tfm=null;CAR.tfmNext=d+TFM_GAP;
  if(ok){const f=SITE[F.s]&&SITE[F.s].own;if(f&&FAC[f])addRep(f,5);if(f!=='relief'&&CAR.fac&&CAR.fac.relief)CAR.fac.relief.rep=clamp(CAR.fac.relief.rep+3,-100,100);
    tprAdd(F.s,8);CAR.tfmThx=CAR.tfmThx||{};CAR.tfmThx[F.s]=d+TFM_THX;radio('ops','tfm.done',{place:siteName(F.s)})}
  else{tprAdd(F.s,-20);radio('ops','tfm.over',{place:siteName(F.s)})}return true}
function tfmFill(sid,g,n){const F=tfmOf();if(!F||F.s!==sid||g!=='food'||!(n>0))return 0;F.got+=n;if(F.got>=F.need)tfmEnd(true);return n}
function tfmDay(r){if(!CAR)return 0;const d=CAR.day||0;if(CAR.tfmThx)for(const k of Object.keys(CAR.tfmThx))if(CAR.tfmThx[k]<=d)delete CAR.tfmThx[k];
  const F=tfmOf();if(F){tprAdd(F.s,-2);if(d-F.day0>=TFM_LEN){tfmEnd(false);return -1}return 0}return tfmStart(undefined,r)?1:0}
{const mp0=midPrice;midPrice=function(s,g){const k=mp0.apply(this,arguments);const F=tfmOf();return F&&s&&s.id===F.s&&g==='food'?k*TFM_K:k}}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);return s&&s.id&&tfmThx(s.id)?k*(1-TFM_THXK):k}}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&sold>0&&got>0)tfmFill(s.id,g,sold);return got}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tfmD===CAR.day)return;if(CAR.tfmD!==undefined)tfmDay();CAR.tfmD=CAR.day}}
function tfmHTML(sid){const F=tfmOf(),t=sid?tfmThx(sid):0;if(!F&&!t)return'';const d=CAR.day||0;let h='<h3>'+th('tfm.title')+'</h3>';
  if(F){const v={place:siteName(F.s),got:F.got,count:F.need,days:Math.max(0,F.day0+TFM_LEN-d)};h+='<div class="item"><p>'+th(F.s===sid?'tfm.here':'tfm.away',v)+'</p></div>'}
  if(t)h+='<div class="item"><p>'+th('tfm.thx',{days:t})+'</p></div>';return h}
{const mk0=TAB.market;TAB.market=()=>mk0()+tfmHTML(G&&G.market?G.market.site:null)}
