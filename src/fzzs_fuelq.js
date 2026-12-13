// ---------------------------------------------------------------- dirty fuel: some towns sell fuel with water in it, cheap; water in the tank makes the engine cough in flight until it's drained at base
const FSEP={k:'fsep',cr:900};
function fqOf(s){if(!s||!CAR)return 1;CAR.fq=CAR.fq||{};let Q=CAR.fq[s.id];if(!Q||CAR.day>Q.until){let q=rnd(.35,1);if(s.own==='you'){const W=tw(s);if(W)q=clamp(q+.2-W.unrest/200,.3,1)}Q=CAR.fq[s.id]={q:+q.toFixed(2),until:CAR.day+4,known:Q&&Q.known&&CAR.day<=Q.until?1:0}}return Q.q}
const fqWord=q=>q>=.8?'clean':q>=.55?'cloudy':'bad';
function fqTown(h){return SITES.find(s=>(s.type==='town'||s.own==='you')&&s.type!=='base'&&dist2(s,h)<s.ro&&(s.own==='you'||!hostileTo(s.own)))}
{const f=s_pay;s_pay=function(n){const s=G&&G.fqSite?SITE[G.fqSite]:null;return f(n*(s?.55+.45*fqOf(s):1))}}
function updFuelQ(dt){const h=HL;if(!G||!CAR||state!=='play'||!h||!h.alive||h.kind!=='heli')return;G.fqSite=null;h.water=h.water||0;
  if(landedOK(h)){const atBase=dist2(SITE.base,h)<200;if(atBase){h.water=Math.max(0,h.water-dt*.05);return}const s=fqTown(h);if(!s)return;const q=fqOf(s);G.fqSite=s.id;
    if(G.fqSaid!==s.id&&(h.mercs||[]).some(m=>m.role==='mechanic'||m.role==='engineer')){G.fqSaid=s.id;CAR.fq[s.id].known=1;radio('pilot','pilot.fq_'+fqWord(q),{place:siteName(s.id)})}
    if(G.service&&h.fuel<.999){CAR.fq[s.id].known=1;h.water=Math.min(1,h.water+dt*.042*(1-q)*1.6*(h.g&&h.g.fsep?.35:1))}return}
  G.fqSaid=null;if(h.onGround||!h.eng)return;h.water=Math.max(0,h.water-dt*.0015);G.cough=Math.max(0,(G.cough||0)-dt);
  if(h.water>.06&&!G.cough&&Math.random()<dt*h.water*.8){G.cough=.9;radio('pilot','pilot.fq_cough');CAR.fqCough=(CAR.fqCough||0)+1}
  if(G.cough>0){h.vy-=GRAV*.45*dt;G.prompt={k:'ui.fq_cough',age:0};G.fqT=(G.fqT||0)-dt;if(G.fqT<=0){G.fqT=.08;emit(h.x,h.y+1.5,h.z,rnd(-1,1),2,rnd(-1,1),1,1.5,4,.15,.15,.15,.6,2,-.1)}}}
function fqGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let s=`<div class="item"><b>${th('fq.gear')}</b>`;
  s+=g.fsep?`<p class="small">${th('fq.has')}</p>`:`<p class="small">${th('fq.what')}</p>`+B(th('fq.buy',{cr:nf(FSEP.cr)}),()=>{if(!canPay(FSEP.cr))return toast(t('sky.cash'));money(-FSEP.cr);g.fsep=1;logE('log.fq_buy');saveCareer();renderUI()},{k:FSEP.k,off:!canPay(FSEP.cr)});return s+'</div>'}
function fqHTML(){const h=HL,w=h&&h.water||0;CAR.fq=CAR.fq||{};const known=Object.entries(CAR.fq).filter(([id,Q])=>Q.known&&CAR.day<=Q.until&&SITE[id]);
  let s=`<div class="item"><b>${th('fq.title')}</b> ${chip(th('fq.water',{n:Math.round(w*100)}),w>.06?'#ffd27a':'#cfe8cf')}`;
  for(const [id,Q] of known.slice(0,8))s+=`<p class="small">${th('fq.town_'+fqWord(Q.q),{place:siteName(id)})}</p>`;return s+`<p class="small">${th('fq.how')}</p></div>`}
{const gg=TAB.garage;TAB.garage=()=>gg()+fqGarHTML()}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+fqHTML()}
