// ---------------------------------------------------------------- insurance: a policy on your aircraft, honest claims, and dishonest ones
const insOf=()=>CAR?(CAR.ins=CAR.ins||{on:0,due:0,claims:0,black:0,pend:[],fake:-9}):null;
const insValue=g=>Math.max(6000,VEH[g.v]&&VEH[g.v].price||0);
const insPrem=()=>{const I=insOf();return Math.round(CAR.gar.reduce((s,g)=>s+insValue(g),0)*.03*(1+I.claims*.25)/10)*10};
{const cr=crash;crash=function(h,why){const was=h&&h.alive;cr(h,why);const I=CAR&&CAR.ins;if(was&&I&&I.on&&h.g&&!I.pend.some(p=>p.u===h.g.u))I.pend.push({u:h.g.u,day:CAR.day})}}
function insBuy(){const I=insOf();if(I.on||CAR.day<I.black)return'no';const p=insPrem();if(!canPay(p))return'cr';money(-p);I.on=1;I.due=CAR.day+5;logE('log.ins_buy',{cr:nf(p)});saveCareer();return'ok'}
function insStop(){const I=insOf();I.on=0;I.pend=[];logE('log.ins_stop');saveCareer()}
function insDay(){const I=CAR.ins;if(!I||!I.on||CAR.day<I.due)return;const p=insPrem();if(canPay(p)){money(-p);I.due=CAR.day+5}else{I.on=0;I.pend=[];logE('log.ins_lapsed')}
  if(I.claims>0&&Math.random()<.25)I.claims--}
function insClaim(u){const I=insOf();const c=I.pend.find(p=>p.u===u);const g=CAR.gar.find(x=>x.u===u);I.pend=I.pend.filter(p=>p!==c);if(!c||!g)return 0;
  const pay=Math.round(insValue(g)*.5/50)*50;money(pay);I.claims++;logE('log.ins_paid',{cr:nf(pay)});saveCareer();return pay}
function insFake(){const I=insOf();if(!I.on||CAR.day-I.fake<5)return'';I.fake=CAR.day;deed('greed',1);const g=activeVeh();
  if(Math.random()<.55){const pay=Math.round(insValue(g)*.35/50)*50;money(pay);I.claims++;logE('log.ins_fake_paid',{cr:nf(pay)});saveCareer();return'paid'}
  I.on=0;I.pend=[];I.black=CAR.day+20;money(-Math.min(CAR.cr,1500));logE('log.ins_caught');radio('ops','ops.ins_caught');saveCareer();return'caught'}
function insHTML(){const I=insOf();const re=()=>renderUI();let h=`<h3>${th('ins.title')}</h3><div class="item">`;
  if(!I.on){if(CAR.day<I.black)return h+`<p class="small">${th('ins.black',{count:I.black-CAR.day})}</p></div>`;
    return h+`<p class="small">${th('ins.offer',{cr:nf(insPrem())})}</p>`+B(th('ins.buy',{cr:nf(insPrem())}),()=>{insBuy();re()},{k:'insbuy',off:!canPay(insPrem())})+'</div>'}
  h+=`<p class="small">${th('ins.on',{cr:nf(insPrem()),count:Math.max(0,I.due-CAR.day)})}</p>`;
  for(const c of I.pend){const g=CAR.gar.find(x=>x.u===c.u);if(!g)continue;h+=B(th('ins.claim',{veh:vehLabel(g),cr:nf(Math.round(insValue(g)*.5/50)*50)}),()=>{insClaim(c.u);re()},{k:'insc'+c.u,cls:'primary'})}
  if(CAR.day-I.fake>=5)h+=B(th('ins.fake'),()=>{const r=insFake();toast(t(r==='paid'?'ins.t_paid':'ins.t_caught'),r==='paid'?'good':'bad');re()},{k:'insfake'});
  return h+B(th('ins.stop'),()=>{insStop();re()},{k:'insstop'})+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+insHTML()}
