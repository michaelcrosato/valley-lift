// Round 719: warehouses. Rent a warehouse in a town and keep goods there, apart from your base. Buy cheap, store it where it will be wanted, and sell when the price is right, or leave goods ready for a later run. Rent is due every day; if you can't pay, the landlord takes goods instead. When a town changes hands, the new masters may seize what's inside. Two warehouses at most, forty units in each.
const TWH_MAX=2,TWH_CAP=40,TWH_RENT=15,TWH_SEIZE=.5;
function twhOf(){if(!CAR)return null;return CAR.twh||(CAR.twh={})}
function twhN(sid){const W=twhOf();const w=W&&W[sid];return w?Object.values(w).reduce((a,n)=>a+n,0):0}
function twhRent(sid){const W=twhOf(),s=SITE[sid];if(!W||!s||s.type!=='town'||W[sid]||Object.keys(W).length>=TWH_MAX||!canPay(TWH_RENT))return false;money(-TWH_RENT);W[sid]={};radio('ops','twh.rented',{place:siteName(sid)});return true}
function twhClose(sid){const W=twhOf();if(!W||!W[sid]||twhN(sid)>0)return false;delete W[sid];return true}
function twhPut(sid,g,n){const W=twhOf();if(!W||!W[sid]||!GOODS[g])return 0;n=Math.min(n,holdOf()[g]||0,TWH_CAP-twhN(sid));if(n<=0)return 0;addHold(g,-n);W[sid][g]=(W[sid][g]||0)+n;return n}
function twhTake(sid,g,n){const W=twhOf();const w=W&&W[sid];if(!w||!w[g])return 0;n=Math.min(n,w[g],holdCap()-holdN());if(n<=0)return 0;w[g]-=n;if(w[g]<=0)delete w[g];addHold(g,n);return n}
function twhDay(){const W=twhOf();if(!W)return 0;let n=0;for(const sid of Object.keys(W)){if(canPay(TWH_RENT)){money(-TWH_RENT);n++;continue}
    const w=W[sid];const g=Object.keys(w).sort((a,b)=>w[b]-w[a])[0];if(!g){delete W[sid];radio('ops','twh.closed',{place:siteName(sid)});continue}
    w[g]-=1;if(w[g]<=0)delete w[g];radio('ops','twh.distrain',{place:siteName(sid),good:goodName(g)})}return n}
function twhSeize(sid,r){const W=twhOf();if(!W||!W[sid]||!twhN(sid))return false;if((r===undefined?Math.random():r)>=TWH_SEIZE){radio('ops','twh.spared',{place:siteName(sid)});return false}
  W[sid]={};radio('ops','twh.seized',{place:siteName(sid)});return true}
{const so0=setOwner;setOwner=function(s,f,why){const id=s&&s.id||s,was=SITE[id]&&SITE[id].own;const r=so0.apply(this,arguments);if(SITE[id]&&SITE[id].own!==was&&SITE[id].own!=='you')twhSeize(id);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.twhD===CAR.day)return;if(CAR.twhD!==undefined)twhDay();CAR.twhD=CAR.day}}
function twhHTML(sid){const W=twhOf();if(!W)return'';const s=sid&&SITE[sid];let h='';const keys=Object.keys(W);
  if(s&&s.type==='town'){if(W[sid]){const w=W[sid];h+='<div class="item"><p>'+th('twh.here',{count:twhN(sid),cap:TWH_CAP,cr:TWH_RENT})+'</p></div>';
      for(const g of Object.keys(holdOf())){if(!GOODS[g])continue;h+='<div class="item"><p>'+th('twh.hold',{good:goodName(g),count:holdOf()[g]})+'</p><div class="row">'+B(th('twh.put'),()=>{twhPut(sid,g,holdOf()[g]||0);renderUI()},{k:'twhp'+g,off:twhN(sid)>=TWH_CAP})+'</div></div>'}
      for(const g of Object.keys(w))h+='<div class="item"><p>'+th('twh.stored',{good:goodName(g),count:w[g]})+'</p><div class="row">'+B(th('twh.take'),()=>{twhTake(sid,g,w[g]);renderUI()},{k:'twht'+g,off:holdCap()-holdN()<=0})+'</div></div>';
      if(!twhN(sid))h+='<div class="row">'+B(th('twh.close'),()=>{twhClose(sid);renderUI()},{k:'twhc'})+'</div>'}
    else h+='<div class="item"><p>'+th('twh.offer',{cr:TWH_RENT,cap:TWH_CAP})+'</p><div class="row">'+B(th('twh.rent'),()=>{twhRent(sid);renderUI()},{k:'twhr',off:keys.length>=TWH_MAX||!canPay(TWH_RENT)})+'</div></div>'}
  for(const k of keys)if(k!==sid)h+='<div class="item"><p>'+th('twh.away',{place:siteName(k),count:twhN(k)})+'</p></div>';
  return h?'<h3>'+th('twh.title')+'</h3>'+h:''}
{const mk0=TAB.market;TAB.market=()=>mk0()+twhHTML(G&&G.market?G.market.site:null)}
