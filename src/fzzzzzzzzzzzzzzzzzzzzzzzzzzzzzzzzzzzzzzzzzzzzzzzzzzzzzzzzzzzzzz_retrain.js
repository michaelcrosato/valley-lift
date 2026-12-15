// ---------------------------------------------------------------- retraining: send a crew member on a course to learn a different job. It costs money, and nobody enjoys going back to school
const RT_BASE=600,RT_LV=150;
const rtCost=m=>RT_BASE+RT_LV*(m.lvl||1);
const rtOk=m=>!!(m&&m.st==='ok'&&!m.away);
function rtDo(m,role){if(!CAR||!rtOk(m)||!ROLES.includes(role)||role===m.role)return false;const c=rtCost(m);if(!canPay(c))return false;money(-c);m.role=role;m.mood=clamp(m.mood-8,0,100);
  const v={name:mercName(m),role:t('role.'+role)};m.hist.push({d:CAR.day,k:'hist.retrained',v:{role:v.role}});logE('log.retrained',v);CAR.rtN=(CAR.rtN||0)+1;saveCareer();return true}
function rtHTML(){if(!CAR)return'';const ms=CAR.crew.filter(rtOk);if(!ms.length)return'';const re=()=>renderUI();let h=`<h3>${th('rx.title')}</h3><div class="item"><p class="small dim">${th('rx.note')}</p>`;
  const m=ms.find(x=>x.id===UI.rtM);
  if(!m){for(const x of ms.slice(0,8))h+=B(th('rx.pick',{name:mercName(x),role:t('role.'+x.role)}),()=>{UI.rtM=x.id;re()},{k:'rt'+x.id});return h+'</div>'}
  const c=rtCost(m);h+=`<p class="small">${th('rx.who',{name:mercName(m),cr:nf(c)})}</p>`;
  for(const r of ROLES)if(r!==m.role)h+=B(th('role.'+r),()=>{if(!rtDo(m,r))return toast(t('sky.cash'));UI.rtM=null;toast(t('rx.done',{name:mercName(m),role:t('role.'+r)}),'good');re()},{k:'rtr'+r,off:!canPay(c)});
  return h+B(th('rx.back'),()=>{UI.rtM=null;re()},{k:'rtx'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+rtHTML()}
