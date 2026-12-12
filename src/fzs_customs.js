// ---------------------------------------------------------------- customs: land at a town with arms or spirits in the hold and the inspectors may come aboard
const CUSTK={auth:.6,relief:.4,front:.2,corv:.15,salt:.05};
const illHold=()=>{const H=holdOf(),o={};for(const g in H)if(GOODS[g]&&GOODS[g].ill&&H[g]>0)o[g]=H[g];return o};
const illValue=o=>Object.entries(o).reduce((a,[g,n])=>a+n*GOODS[g].p,0);
function custChance(s){const f=s.own;if(!FAC[f]||f==='you')return 0;let c=CUSTK[f]!==undefined?CUSTK[f]:.15;c+=((CAR.heat||{})[f]||0)/200;c-=Math.max(0,(CAR.rep&&CAR.rep[f]||0))/400;const g=activeVeh();if(g&&g.hide)c*=.4;return clamp(c,0,.9)}
{const ot=openTrader;openTrader=function(s){if(!CAR||!G||!s||G.custOK===s.id)return ot(s);const ill=illHold();if(!Object.keys(ill).length){G.custOK=s.id;return ot(s)}
  G.custOK=s.id;if(Math.random()>=custChance(s))return ot(s);const v=illValue(ill),bribe=Math.max(300,Math.round(v*.35/50)*50);
  addDecision('customs',{fac:facName(s.own),place:siteName(s.id),goods:Object.entries(ill).map(([g,n])=>n+' '+goodName(g)).join(', '),cr:nf(bribe)},{site:s.id,bribe},['bribe','declare','run']);G.custWait=s.id;openHub('inbox')}}
EVR.customs=(o,d)=>{const s=SITE[d.site];if(!s)return;const f=s.own;CAR.heat=CAR.heat||{};const H=holdOf(),ill=illHold();const take=()=>{for(const g in ill)delete H[g]};
  if(o==='bribe'){if(!canPay(d.bribe)){o='declare'}else{money(-d.bribe);const ok=Math.random()<(f==='relief'?.3:f==='auth'?.7:.8);if(ok){CAR.heat[f]=(CAR.heat[f]||0)+5;logE('log.cust_bribe',{cr:nf(d.bribe)});return}
    take();addRep(f,-8,true);CAR.heat[f]=(CAR.heat[f]||0)+30;logE('log.cust_bribe_fail',{cr:nf(d.bribe)});radio('pilot','pilot.cust_bribe_fail');return}}
  if(o==='declare'){take();const fine=Math.round(illValue(ill)*.2/10)*10;if(fine)money(-Math.min(CAR.cr,fine));addRep(f,-2,true);CAR.heat[f]=(CAR.heat[f]||0)+15;logE('log.cust_declare',{cr:nf(fine)});return}
  if(o==='run'){addRep(f,-6,true);CAR.heat[f]=(CAR.heat[f]||0)+35;G.custOK=null;logE('log.cust_run');radio('pilot','pilot.cust_run');
    if(G&&HL)for(let i=0;i<4;i++){const a=rnd(0,TAU),e=infantry(HL.x+Math.cos(a)*rnd(40,80),HL.z+Math.sin(a)*rnd(40,80),'e',null);e.fac=f;e.hunt=1;e.grp='cust';G.ents.push(e)}}};
function updCustoms(dt){if(!G||!HL)return;if(!HL.onGround||!HL.alive)G.custOK=null;if(G.custWait&&!(CAR.dec||[]).some(d=>d.k==='customs')){const id=G.custWait;G.custWait=null;const s=SITE[id];if(s&&HL.onGround&&G.custOK===id&&state==='menu'){closeAll();openTrader(s)}}}
function custDay(){if(!CAR.heat)return;for(const f in CAR.heat){CAR.heat[f]=Math.max(0,CAR.heat[f]-3);if(!CAR.heat[f])delete CAR.heat[f]}}
function custHTML(){const g=activeVeh();if(!g)return'';let h=`<div class="item"><b>${th('cust.title')}</b>`;h+=g.hide?`<p class="small">${th('cust.has')}</p>`:`<p class="small">${th('cust.what')}</p>`+B(th('cust.buy',{cr:nf(2500)}),()=>{if(!canPay(2500))return toast(t('cust.cash'));money(-2500);g.hide=1;logE('log.cust_hide');saveCareer();renderUI()},{k:'custh',off:!canPay(2500)});
  const H=CAR.heat||{},hot=Object.keys(H).filter(f=>H[f]>=10);if(hot.length)h+=`<p class="small">${th('cust.heat',{facs:hot.map(facName).join(', ')})}</p>`;return h+'</div>'}
{const gg=TAB.garage;TAB.garage=()=>gg()+custHTML()}
