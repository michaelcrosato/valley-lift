// ---------------------------------------------------------------- callings: the kind of mercenary you are becoming, earned by what you do
const CALLS={soldier:{st:'jobs',at:[3,10,25,60]},hunter:{st:'kills',at:[20,75,200,500]},rescuer:{st:'saved',at:[3,10,25,60]},pirate:{st:'robbed',at:[2,8,20,50]},
  ferryman:{st:'fares',at:[3,10,25,60]},seeker:{st:'digs',at:[2,6,15,35]},trader:{st:'traded',at:[5,20,60,150]}};
const CALL_ORDER=Object.keys(CALLS);
const callN=k=>CAR&&CAR.st?CAR.st[CALLS[k].st]||0:0;
function callTier(k){const n=callN(k),a=CALLS[k].at;let i=0;while(i<a.length&&n>=a[i])i++;return i}
const callK=k=>CAR?1+.08*callTier(k):1;
function callDay(){if(!CAR)return;CAR.calls=CAR.calls||{};for(const k of CALL_ORDER){const t0=CAR.calls[k]||0,t1=callTier(k);if(t1>t0){CAR.calls[k]=t1;
  logE('log.call_up',{call:t('calls.'+k),rank:t('call.rank.'+t1)});radio('ops','ops.call_up',{call:t('calls.'+k),rank:t('call.rank.'+t1)})}}}
const callMain=()=>CALL_ORDER.map(k=>[k,callTier(k),callN(k)]).sort((a,b)=>b[1]-a[1]||b[2]-a[2])[0];
function callingsHTML(){if(!CAR)return'';const m=callMain();
  let h=`<h3>${th('call.title')}</h3><p class="small dim">${m&&m[1]?th('call.you_are',{call:t('calls.'+m[0]),rank:t('call.rank.'+m[1])}):th('call.none')}</p><div class="grid2">`;
  for(const k of CALL_ORDER){const n=callN(k),ti=callTier(k),a=CALLS[k].at,nx=a[ti],pv=ti?a[ti-1]:0;
    h+=`<div class="item"><div class="tags"><b>${th('call.'+k)}</b>${chip(th('call.rank.'+ti),ti?'#ffd35a':'#d9ddd2')}</div><p class="small dim">${th('calld.'+k)}</p>`+
      (nx?`<div class="stat"><span>${th('call.next',{n:nf(n),need:nf(nx)})}</span>${barH((n-pv)/(nx-pv),'#9effb0')}</div>`:`<p class="small">${th('call.max')}</p>`)+
      (ti?`<p class="small">${th('call.perk',{pct:Math.round((callK(k)-1)*100)})}</p>`:'')+'</div>'}
  return h+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+callingsHTML()}
