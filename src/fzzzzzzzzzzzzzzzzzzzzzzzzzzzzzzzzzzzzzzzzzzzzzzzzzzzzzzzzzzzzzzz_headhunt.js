// ---------------------------------------------------------------- asking around: once a day, pay the bar a finder's fee and someone with the job you need turns up among the recruits
const HH_FEE=250;
const hhReady=()=>!!(CAR&&CAR.hhD!==CAR.day);
function hhAsk(role){if(!CAR||!ROLES.includes(role)||!hhReady()||!canPay(HH_FEE))return null;money(-HH_FEE);CAR.hhD=CAR.day;const m=genMerc();m.role=role;m.hist.push({d:CAR.day,k:'hist.headhunt'});(CAR.cands=CAR.cands||[]).unshift(m);CAR.hhN=(CAR.hhN||0)+1;saveCareer();return m}
function hhHTML(){if(!CAR)return'';let h=`<h3>${th('hh.title')}</h3><div class="item"><p class="small dim">${th('hh.note',{cr:nf(HH_FEE)})}</p>`;
  if(!hhReady())return h+`<p class="small">${th('hh.done')}</p></div>`;
  for(const r of ROLES)h+=B(th('role.'+r),()=>{const m=hhAsk(r);if(!m)return toast(t('sky.cash'));toast(t('hh.found',{name:mercName(m),role:t('role.'+r)}),'good');renderUI()},{k:'hh'+r,off:!canPay(HH_FEE)});
  return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hhHTML()}
