// Round 680: shop talk. Crewmates who do the same job get together once a week to swap tips: they learn a little, cheer up and grow closer. Someone who is the only medic, engineer or mechanic in camp becomes everyone's go-to expert instead, which most enjoy but a loner finds a nuisance. You can pay for a trade manual for any job, which gives the people who do it more to talk about.
const SHT_SKILL=['medic','engineer','mechanic'];
function shtUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function shtBook(role){if(!CAR||!role)return false;CAR.shtB=CAR.shtB||{};if(CAR.shtB[role])return false;if(!canPay(1)){toast(t('sht.broke'),'bad');return false}CAR.cr-=1;CAR.shtB[role]=true;return true}
function shtDay(){if(!CAR)return'none';const d=CAR.day||0;if(d%7!==5)return'none';const L=bnkAll().filter(m=>m.st==='ok');const by={};for(const m of L)(by[m.role]=by[m.role]||[]).push(m);
  const res={talk:0,expert:0};
  for(const r in by){const g=by[r];const xp=(CAR.shtB&&CAR.shtB[r])?20:10;
    if(g.length>=2){for(const m of g){shtUp(m,1);mercXP(m,xp);for(const o of g)if(o!==m)m.rel[o.id]=clamp((m.rel[o.id]||0)+1,-100,100)}res.talk+=g.length}
    else if(SHT_SKILL.includes(r)){const e=g[0];const asker=L.filter(o=>o!==e).sort((a,b)=>(a.mood||0)-(b.mood||0))[0];if(!asker)continue;
      shtUp(e,e.quirk==='loner'?-1:1);asker.rel[e.id]=clamp((asker.rel[e.id]||0)+1,-100,100);res.expert++;
      radio('m:'+mercName(e),e.quirk==='loner'?'sht.pester':'sht.expert',{name:mercName(asker)})}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.shtD===CAR.day)return;if(CAR.shtD!==undefined)shtDay();CAR.shtD=CAR.day}}
function shtHTML(){if(!CAR)return'';const roles=[...new Set(bnkAll().map(m=>m.role))].filter(r=>!(CAR.shtB&&CAR.shtB[r]));if(!roles.length)return'';
  return'<div class="stat">'+th('sht.title')+' '+roles.slice(0,4).map(r=>B(th('sht.buy',{role:t('role.'+r)})+' '+t('ui.cr',{cr:nf(1)}),()=>{shtBook(r);renderUI()},{k:'sht_'+r})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+shtHTML()}
