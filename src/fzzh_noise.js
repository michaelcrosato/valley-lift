// ---------------------------------------------------------------- noise at night: a helicopter low over the rooftops wakes everyone, and people remember who did it
const QUIET={k:'quiet',cr:1400};
function noiseExempt(h){return !!((CAR.med&&CAR.med.aboard)||(CAR.aval&&CAR.aval.aboard>0)||CAR.fire)}
function updNoise(dt){const h=HL;if(!G||!CAR||state!=='play'||!h||!h.alive||h.kind!=='heli'||h.onGround||nightK()<.5)return;const agl=h.y-terrH(h.x,h.z);if(agl>120)return;
  const N=CAR.noise||(CAR.noise={m:{},n:0,day:{}});const g=h.g,q=g&&g.quiet?.45:1,loud=(1-agl/120)*q*(.6+.4*(h.thrust||1));
  for(const s of SITES){if(s.type!=='town'&&s.type!=='base')continue;const d=Math.hypot(s.x-h.x,s.z-h.z),R=(s.ro||200)+300;if(d>R)continue;
    if(noiseExempt(h))continue;if(typeof festToday==='function'&&festToday()&&CAR.fest.site===s.id)continue;N.m[s.id]=(N.m[s.id]||0)+dt*loud*(1-d/R*.5);if(N.m[s.id]>14&&N.day[s.id]!==CAR.day){N.m[s.id]=0;N.day[s.id]=CAR.day;noiseComplain(s)}}}
function noiseComplain(s){const N=CAR.noise;N.n++;if(s.type==='base'){moodAll(-2);radio('ops','ops.noise_base');logE('log.noise_base');return}
  if(s.own==='you'&&typeof tw==='function'){const W=tw(s);if(W)W.unrest=clamp(W.unrest+4,0,100)}else if(FAC[s.own])addRep(s.own,-2,true);
  radio('ops','ops.noise_town',{place:siteName(s.id)});logE('log.noise_town',{place:siteName(s.id)});N.towns=N.towns||{};N.towns[s.id]=(N.towns[s.id]||0)+1}
function noiseDay(){const N=CAR.noise;if(!N)return;for(const k in N.m)N.m[k]=Math.max(0,N.m[k]*.3)}
function noiseHTML(){const N=CAR.noise;if(!N||!N.n)return'';let worst=null,wn=0;for(const k in(N.towns||{}))if(N.towns[k]>wn){wn=N.towns[k];worst=k}
  return `<div class="item"><b>${th('noise.title')}</b> ${chip(th('noise.count',{count:N.n}),'#ffd27a')}<p class="small">${th('noise.how')}</p>${worst?`<p class="small">${th('noise.worst',{place:siteName(worst),count:wn})}</p>`:''}</div>`}
function noiseGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let s=`<div class="item"><b>${th('noise.quiet_title')}</b>`;
  s+=g.quiet?`<p class="small">${th('noise.has_quiet')}</p>`:`<p class="small">${th('noise.what_quiet')}</p>`+B(th('noise.buy_quiet',{cr:nf(QUIET.cr)}),()=>{if(!canPay(QUIET.cr))return toast(t('sky.cash'));money(-QUIET.cr);g.quiet=1;logE('log.noise_quiet');saveCareer();renderUI()},{k:QUIET.k,off:!canPay(QUIET.cr)});return s+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+noiseHTML()}
{const gg=TAB.garage;TAB.garage=()=>gg()+noiseGarHTML()}
