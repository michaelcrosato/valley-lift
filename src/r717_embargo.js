// Round 717: embargoes. A faction at odds with another can declare an embargo on its towns for a dozen days. Goods are scarce there, so prices are up by a third, and selling into those towns pays well. But the faction that called the embargo has eyes on the road: a sale there may be seen, and that costs you their good will. You can pledge to honour the embargo for their thanks now and a favour if you keep your word; break the pledge and get caught, and they take it hard.
const TEM_CH=.03,TEM_GAP=15,TEM_LEN=12,TEM_K=1.3,TEM_SEEN=.25;
function temOf(){return CAR&&CAR.tem||null}
function temPairs(){const P=[];for(const a of FACS)for(const b of FACS){if(a===b||!FAC[a]||!FAC[b])continue;if(rel(a,b)>-.4)continue;if(!towns().some(s=>s.own===b))continue;P.push([a,b])}return P}
function temStart(by,on,r){if(!CAR||CAR.tem)return null;if((r===undefined?Math.random():r)>=TEM_CH)return null;if((CAR.day||0)<(CAR.temNext||0))return null;
  const P=temPairs();const p=by&&on?P.find(x=>x[0]===by&&x[1]===on):pick(P);if(!p)return null;
  const E={by:p[0],on:p[1],day0:CAR.day||0,sold:0,pledge:false};CAR.tem=E;radio('ldr:'+E.by,'tem.start',{fac:facName(E.by),foe:facName(E.on)});return E}
function temPledge(){const E=temOf();if(!E||E.pledge)return false;E.pledge=true;addRep(E.by,3);radio('ldr:'+E.by,'tem.thanks',{fac:facName(E.by)});return true}
function temSale(sid,n,r){const E=temOf(),s=SITE[sid];if(!E||!s||s.own!==E.on||!(n>0))return 0;E.sold+=n;addRep(E.on,1);
  if((r===undefined?Math.random():r)<TEM_SEEN){const hit=E.pledge?-10:-4;addRep(E.by,hit);if(E.pledge)E.broke=true;radio('ldr:'+E.by,E.pledge?'tem.broke':'tem.seen',{fac:facName(E.by),place:siteName(sid)});return hit}return 0}
function temEnd(){const E=temOf();if(!E)return false;CAR.tem=null;CAR.temNext=(CAR.day||0)+TEM_GAP;let kept=false;
  if(E.pledge&&!E.sold){kept=true;tfaGain(E.by,'tem')}radio('ldr:'+E.by,kept?'tem.kept':'tem.end',{fac:facName(E.by),foe:facName(E.on)});return kept?2:1}
function temDay(r){if(!CAR)return 0;const E=temOf();if(E){if((CAR.day||0)-E.day0>=TEM_LEN)return temEnd()?-1:0;return 0}return temStart(undefined,undefined,r)?1:0}
{const mp0=midPrice;midPrice=function(s,g){const k=mp0.apply(this,arguments);const E=temOf();return E&&s&&s.own===E.on?k*TEM_K:k}}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&sold>0&&got>0)temSale(s.id,sold);return got}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.temD===CAR.day)return;if(CAR.temD!==undefined)temDay();CAR.temD=CAR.day}}
function temHTML(sid){const E=temOf();if(!E)return'';const d=CAR.day||0,s=sid&&SITE[sid];const v={fac:facName(E.by),foe:facName(E.on),days:Math.max(0,E.day0+TEM_LEN-d)};
  let h='<h3>'+th('tem.title')+'</h3><div class="item"><p>'+th('tem.line',v)+'</p>';
  if(s&&s.own===E.on)h+='<p>'+th('tem.here',v)+'</p>';
  if(E.pledge)h+='<p>'+th(E.sold?'tem.pledged_sold':'tem.pledged',v)+'</p>';
  else h+='<div class="row">'+B(th('tem.pledge'),()=>{temPledge();renderUI()},{k:'temp'})+'</div>';return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+temHTML(G&&G.market?G.market.site:null)}
