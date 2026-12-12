// ---------------------------------------------------------------- the night auction: rare gear, sold to whoever wants it most, in a town that changes every time
const AUC_WHO=6;
function aucOf(){if(!CAR)return null;return CAR.auc=CAR.auc||{site:null,day:-99,next:CAR.day+1,lots:[]}}
function aucInvited(){const N=ensureName();if(!N)return false;return N.greed+N.ruth+N.dare>=4||(CAR.st.earned||0)>=20000}
function openAuction(){const A=aucOf();const s=pick(SITES.filter(x=>x.type==='town'));if(!s)return null;A.site=s.id;A.day=CAR.day;A.next=CAR.day+5;
  const lv=Math.max(1,CAR.pilot.lvl+1);A.lots=[0,1,2].map(()=>{const it=rollItem(lv,{r:Math.max(2,rollRarity(1))});const v=itemValue(it);
    return{it,bid:Math.round(v*.6/50)*50,who:-1,max:Math.round(v*rnd(1,2)*(1+it.r*.2)/50)*50,done:0}});return A}
function aucDay(){const A=aucOf();if(!A)return;if(A.site&&CAR.day-A.day>=2){A.site=null;A.lots=[]}if(!A.site&&CAR.day>=A.next){openAuction();if(G&&aucInvited())radio('ops','ops.auction',{place:siteName(A.site)})}}
const aucNext=L=>L.who===-1&&!L.bid0?L.bid:Math.round(L.bid*1.1/50)*50;
function aucBid(i){const A=aucOf();const L=A&&A.lots[i];if(!L||L.done)return'done';const my=L.who===-2?L.bid:aucNext(L);if(L.who===-2)return'lead';if(!canPay(my))return'cr';
  L.bid0=1;const raise=Math.round(my*1.1/50)*50;if(L.max>=raise){L.bid=raise;L.who=Math.random()*AUC_WHO|0;return'out'}
  L.bid=my;L.who=-2;L.done=1;money(-my);gainItem(L.it);logE('log.auc_won',{item:itemName(L.it),cr:nf(my)});deed('greed',1);saveCareer();return'won'}
function aucHTML(s){const A=aucOf();if(!A)return'';if(A.site!==s.id){return A.site&&aucInvited()?`<p class="small dim">${th('auc.elsewhere',{place:siteName(A.site)})}</p>`:''}
  let h=`<h3>${th('auc.title')}</h3>`;if(!aucInvited())return h+`<p class="small dim">${th('auc.invite')}</p>`;h+=`<p class="small dim">${th('auc.note')}</p><div class="grid2">`;
  A.lots.forEach((L,i)=>{const st=L.done?`<p class="small" style="color:#7dffa0">${th('auc.won',{cr:nf(L.bid)})}</p>`:`<p class="small">${L.who>=0?th('auc.top',{cr:nf(L.bid),who:t('auc.who.'+L.who)}):th('auc.start',{cr:nf(L.bid)})}</p>`;
    const my=aucNext(L);h+=itemCard(L.it,st+(L.done?'':B(th('auc.bid',{cr:nf(my)}),()=>{const r=aucBid(i);toast(r==='won'?t('auc.t_won',{item:itemName(L.it)}):r==='out'?t('auc.t_out',{who:t('auc.who.'+L.who),cr:nf(L.bid)}):r==='cr'?t('ui.need_cr',{cr:nf(my)}):t('auc.t_done'),r==='won'?'good':'bad');renderUI()},{k:'auc'+i,off:!canPay(my)})))});
  return h+'</div>'}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+aucHTML(SITE[G.market.site])}}
