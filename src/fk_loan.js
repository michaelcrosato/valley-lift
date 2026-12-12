// ---------------------------------------------------------------- the moneylender: borrow now, pay later, and meet the collectors if you don't
const LOAN_AMT=[2000,5000,10000,20000];
function loanOf(){if(!CAR)return null;return CAR.loan=CAR.loan||{owe:0,due:0,late:0,paid:0,n1:pick(NAMES1),n2:pick(NAMES2)}}
const lenderName=()=>{const L=loanOf();return tn(L.n1)+' '+tn(L.n2)};
const loanLim=()=>{const L=loanOf();return Math.min(20000,2000+L.paid*3000)};
function borrow(n){const L=loanOf();if(!L||L.owe>0||n>loanLim())return false;money(n);L.owe=Math.round(n*1.3/10)*10;L.due=CAR.day+10;L.late=0;L.took=n;deed('dare',1);logE('log.loan_took',{cr:nf(n),owe:nf(L.owe)});saveCareer();return true}
function repay(n){const L=loanOf();if(!L||L.owe<=0)return 0;n=Math.min(n,L.owe,CAR.cr);if(n<=0)return 0;money(-n);L.owe-=n;
  if(L.owe<=0){L.owe=0;if(L.late<3)L.paid++;L.late=0;logE('log.loan_paid',{name:lenderName()});deed('honor',1)}saveCareer();return n}
function loanDay(){const L=loanOf();if(!L||L.owe<=0||CAR.day<=L.due)return;L.late++;L.owe=Math.round(L.owe*1.03/10)*10;
  if(L.late===1)logE('log.loan_late',{name:lenderName()});
  if(L.late>=3&&Math.random()<.5)L.dun=1;
  if(L.late>=8&&CAR.cr>0){const n=Math.min(CAR.cr,L.owe);money(-n);L.owe-=n;logE('log.loan_seized',{cr:nf(n),name:lenderName()});if(L.owe<=0){L.owe=0;L.late=0}}}
function spawnDun(){const L=loanOf(),h=HL;if(!L||!h)return;const p=landSpot(h.x,h.z,rnd(700,1000));if(!p)return;L.dun=0;const f=pick(FACS.filter(x=>x!=='relief'&&FAC[x]));
  for(let i=0;i<4;i++){const a=rnd(0,TAU),d=rnd(10,40);let x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=p.x+i;z=p.z}const e=infantry(x,z,'e',null);e.fac=f;e.hunt=1;e.btyG=1;e.grp='dun';G.ents.push(e)}
  radio('ops','ops.loan_dun',{name:lenderName()})}
function updLoan(dt){const L=CAR&&CAR.loan;if(!L||!L.dun||!HL||!HL.alive||state!=='play')return;spawnDun()}
function loanHTML(){const L=loanOf();if(!L)return'';let h=`<h3>${th('loan.title',{name:lenderName()})}</h3>`;
  if(L.owe>0){const left=L.due-CAR.day;h+=`<p>${th('loan.owe',{cr:nf(L.owe)})} ${th(left>=0?'loan.due':'loan.late',{count:Math.abs(left)})}</p><div class="row">`+
      B(th('loan.repay_all',{cr:nf(Math.min(L.owe,CAR.cr))}),()=>{const n=repay(L.owe);toast(t(n?'loan.t_paid':'ui.need_cr',{cr:nf(n||L.owe)}),n?'good':'bad');renderUI()},{cls:'primary',k:'lpay',off:CAR.cr<=0})+
      (L.owe>1000?B(th('loan.repay_part',{cr:nf(1000)}),()=>{repay(1000);renderUI()},{k:'lpart',off:CAR.cr<1000}):'')+'</div>';
    if(L.late>=3)h+=`<p class="small" style="color:#ff7a6a">${th('loan.warn')}</p>`}
  else{h+=`<p class="small dim">${th('loan.note',{cr:nf(loanLim())})}</p><div class="row">`+LOAN_AMT.filter(n=>n<=loanLim()).map(n=>B(th('loan.take',{cr:nf(n),owe:nf(Math.round(n*1.3/10)*10)}),()=>{if(borrow(n))toast(t('loan.t_took',{cr:nf(n)}),'good');renderUI()},{k:'loan'+n})).join('')+'</div>'}
  return h}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+loanHTML()}}
