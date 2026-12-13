// ---------------------------------------------------------------- the lease line: spare aircraft can work for other outfits while you fly something else, for a day rate, some wear, and a little risk
const LS_K={farm:{rate:.004,wear:1,risk:.01,dmin:5,dmax:8},log:{rate:.007,wear:2,risk:.025,dmin:4,dmax:7},quiet:{rate:.012,wear:2,risk:.05,dmin:3,dmax:6}};
const LS_ORDER=['farm','log','quiet'];
const lsOf=()=>CAR.ls||(CAR.ls={offers:[],day:-99,done:0,lost:0});
const lsCan=g=>!!g&&g.u!==CAR.act&&g.hull>0&&!g.lease&&!g.held&&VEH[g.v].kind!=='car';
const lsDay$=(g,k)=>Math.max(20,Math.round(VEH[g.v].price*LS_K[k].rate/10)*10);
function lsOffers(){const L=lsOf();if(CAR.day-L.day<4&&L.offers.length)return L.offers;L.day=CAR.day;L.offers=LS_ORDER.map(k=>({k,days:LS_K[k].dmin+(Math.random()*(LS_K[k].dmax-LS_K[k].dmin+1)|0)}));return L.offers}
function lsStart(u,k){const g=CAR.gar.find(x=>x.u===u),L=lsOf(),o=L.offers.find(x=>x.k===k);if(!lsCan(g)||!o)return false;
  g.lease={k,d0:CAR.day,days:o.days,rate:lsDay$(g,k),paid:0};L.offers=L.offers.filter(x=>x!==o);if(k==='quiet')addRep('salt',1,true);
  logE('log.ls_out',{veh:vehLabel(g),who:t('ls.k_'+k)});saveCareer();return true}
function lsEnd(g,why){const K=LS_K[g.lease.k],used=CAR.day-g.lease.d0;const S=vstats(g);g.hull=Math.max(1,g.hull-Math.min(S.hull*.6,K.wear*used*S.hull/100));
  logE('log.ls_back',{veh:vehLabel(g),cr:nf(g.lease.paid)});lsOf().done++;g.lease=null;if(why)radio('ops','ops.ls_back',{veh:vehLabel(g)})}
function lsRecall(u){const g=CAR.gar.find(x=>x.u===u);if(!g||!g.lease)return false;const pen=Math.round(g.lease.rate*2/10)*10;money(-pen);lsEnd(g,false);saveCareer();return pen}
function lsFree(u){const g=CAR.gar.find(x=>x.u===u);if(!g||!g.held)return false;const fee=g.held.fee;if(!canPay(fee))return false;money(-fee);g.held=null;addRep('auth',-1,true);saveCareer();return true}
function lsDay(){if(!CAR)return;for(const g of CAR.gar){
    if(g.held&&CAR.day>=g.held.until){logE('log.ls_seized',{veh:vehLabel(g)});radio('ops','ops.ls_seized',{veh:vehLabel(g)});for(const u of Object.values(g.eq||{}))delete CAR.items[u];CAR.gar=CAR.gar.filter(x=>x!==g);lsOf().lost++;continue}
    if(!g.lease)continue;const K=LS_K[g.lease.k];
    if(Math.random()<K.risk){const S=vstats(g);
      if(g.lease.k==='quiet'){g.held={fee:Math.round(VEH[g.v].price*.12/50)*50,until:CAR.day+5};addRep('auth',-3,true);radio('ops','ops.ls_held',{veh:vehLabel(g),cr:nf(g.held.fee)});logE('log.ls_held',{veh:vehLabel(g)});g.lease=null;continue}
      const dep=Math.round(VEH[g.v].price*.15/50)*50;money(dep);g.hull=0;logE('log.ls_crash',{veh:vehLabel(g),cr:nf(dep)});radio('ops','ops.ls_crash',{veh:vehLabel(g),cr:nf(dep)});lsOf().done++;g.lease=null;continue}
    money(g.lease.rate);g.lease.paid+=g.lease.rate;if(CAR.day-g.lease.d0>=g.lease.days)lsEnd(g,true)}}
function lsHTML(atBase){if(!CAR)return'';const L=lsOf(),offers=lsOffers();const spare=CAR.gar.filter(lsCan),out=CAR.gar.filter(g=>g.lease||g.held);
  let h=`<h3>${th('ls.title')}</h3><p class="small dim">${th('ls.note')}</p>`;
  for(const g of out){h+=`<div class="item"><div class="tags"><b>${esc(vehLabel(g))}</b>`;
    if(g.held){h+=`${chip(th('ls.held'),'#ff7a6a')}</div><p class="small">${th('ls.held_note',{cr:nf(g.held.fee),count:Math.max(0,g.held.until-CAR.day)})}</p><div class="row">${B(th('ls.free',{cr:nf(g.held.fee)}),()=>{lsFree(g.u);renderUI()},{off:!canPay(g.held.fee),k:'lsf'+g.u})}</div></div>`;continue}
    const left=Math.max(0,g.lease.d0+g.lease.days-CAR.day);
    h+=`${chip(th('ls.k_'+g.lease.k))}</div><p class="small">${th('ls.out_note',{cr:nf(g.lease.rate),count:left,paid:nf(g.lease.paid)})}</p><div class="row">${B(th('ls.recall',{cr:nf(Math.round(g.lease.rate*2/10)*10)}),()=>{lsRecall(g.u);renderUI()},{off:!atBase,k:'lsr'+g.u})}</div></div>`}
  if(!spare.length)return h+`<p class="small dim">${th('ls.none')}</p>`;
  h+='<div class="grid2">';for(const o of offers){h+=`<div class="item"><div class="tags"><b>${th('ls.k_'+o.k)}</b>${chip(th('ls.days',{count:o.days}))}${chip(th('ls.risk_'+o.k),o.k==='quiet'?'#ff7a6a':o.k==='log'?'#ffd35a':'#9effb0')}</div><p class="small">${th('ls.d_'+o.k)}</p><div class="row">`;
    for(const g of spare)h+=B(th('ls.send',{veh:vehLabel(g),cr:nf(lsDay$(g,o.k))}),()=>{lsStart(g.u,o.k);renderUI()},{off:!atBase,k:'ls'+o.k+g.u});h+='</div></div>'}
  return h+'</div>'}
{const pg=TAB.garage;TAB.garage=()=>pg()+lsHTML(!HL||!HL.alive||where()==='base')}
