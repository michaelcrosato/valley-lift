// Round 757: sponsored students. In a town that is doing well enough, you can pay for a promising local to train for twenty days as a medic, engineer, gunner or the like. When they finish they can join your crew with no hiring fee, already knowing the trade and glad of the chance. Or you can let them stay and work for their own town, which helps it prosper and pleases whoever holds it. If you don't decide within ten days, they decide for themselves and stay home. Two students at a time.
const TSJ_COST=1200,TSJ_DAYS=20,TSJ_MAX=2,TSJ_PROS=30,TSJ_WAIT=10,TSJ_SERVE=3,TSJ_REP=3,TSJ_MOOD=75,TSJ_LVL=2;
function tsjOf(sid){return CAR&&CAR.tsj&&CAR.tsj[sid]||null}
function tsjN(){return Object.keys(CAR&&CAR.tsj||{}).length}
function tsjWhy(sid){const s=SITE[sid];if(!CAR||!s||s.type!=='town')return'no';if(tsjOf(sid))return'have';if(tsjN()>=TSJ_MAX)return'max';if(tprOf(sid)<TSJ_PROS)return'pros';return'ok'}
function tsjSponsor(sid,role){if(tsjWhy(sid)!=='ok'||!canPay(TSJ_COST))return false;money(-TSJ_COST);const d=CAR.day||0,r={role:ROLES.includes(role)?role:pick(ROLES),start:d,end:d+TSJ_DAYS};
  CAR.tsj=CAR.tsj||{};CAR.tsj[sid]=r;radio('ops','tsj.start',{place:siteName(sid),role:t('role.'+r.role)});return true}
function tsjHire(sid){const r=tsjOf(sid);if(!r||!r.grad)return'none';if(CAR.crew.length>=crewCap())return'full';const m=genMerc();m.role=r.role;m.lvl=Math.max(TSJ_LVL,m.lvl||1);m.fee=0;m.mood=TSJ_MOOD;m.home=sid;
  m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.tsj'});delete CAR.tsj[sid];CAR.crew.push(m);radio('ops','tsj.joined',{name:mercName(m),role:t('role.'+m.role)});return''}
function tsjServe(sid){const r=tsjOf(sid);if(!r||!r.grad)return false;delete CAR.tsj[sid];tprAdd(sid,TSJ_SERVE);const f=SITE[sid]&&SITE[sid].own;if(f&&f!=='you'&&FAC[f]&&CAR.fac[f])addRep(f,TSJ_REP);
  radio('ops','tsj.served',{place:siteName(sid)});return true}
function tsjDay(){if(!CAR||!CAR.tsj)return 0;const d=CAR.day||0;let n=0;
  for(const sid of Object.keys(CAR.tsj)){const r=CAR.tsj[sid];if(!SITE[sid]){delete CAR.tsj[sid];continue}
    if(!r.grad&&d>=r.end){r.grad=true;r.until=d+TSJ_WAIT;n++;radio('ops','tsj.grad',{place:siteName(sid),role:t('role.'+r.role)})}
    else if(r.grad&&d>r.until)tsjServe(sid)}
  return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tsjD===CAR.day)return;if(CAR.tsjD!==undefined)tsjDay();CAR.tsjD=CAR.day}}
function tsjHTML(){if(!CAR||!tsjN())return'';const d=CAR.day||0;let h='<h3>'+th('tsj.title')+'</h3><div class="item"><p class="small">'+th('tsj.line',{days:TSJ_DAYS,n:TSJ_MAX})+'</p>';
  for(const sid of Object.keys(CAR.tsj)){const r=CAR.tsj[sid];if(!SITE[sid])continue;const role=t('role.'+r.role),place=siteName(sid);
    if(!r.grad){h+='<p class="small">'+th('tsj.row',{role,place,days:Math.max(0,r.end-d)})+'</p>';continue}
    h+='<p>'+th('tsj.grad_row',{role,place,days:Math.max(0,r.until-d)})+'</p>'+B(th('tsj.hire'),()=>{tsjHire(sid);renderUI()},{k:'tsjh_'+sid,off:CAR.crew.length>=crewCap()})+
      B(th('tsj.serve',{place:siteName(sid)}),()=>{tsjServe(sid);renderUI()},{k:'tsjs_'+sid})}
  return h+'</div>'}
{const cr0=TAB.crew;TAB.crew=()=>cr0()+tsjHTML()}
function tsjMarketHTML(sid){if(!CAR||!sid||!SITE[sid]||SITE[sid].type!=='town')return'';const w=tsjWhy(sid);
  let h='<h3>'+th('tsj.title')+'</h3><div class="item"><p class="small">'+th('tsj.line',{days:TSJ_DAYS,n:TSJ_MAX})+'</p>';
  if(w!=='ok')return h+'<p class="small">'+th('tsj.need_'+w,{n:TSJ_MAX})+'</p></div>';
  return h+B(th('tsj.sponsor',{cr:nf(TSJ_COST)}),()=>{tsjSponsor(sid);renderUI()},{k:'tsjb',off:!canPay(TSJ_COST)})+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tsjMarketHTML(G&&G.market?G.market.site:null)}
