// ---------------------------------------------------------------- the navigator: a new crew job. A fit navigator riding along plots the economical line and the best power setting, so the tanks last longer
ROLES.push('navigator');
const NAV_K=.88;
const navF=()=>Math.max(.6,NAV_K-pstat('chart'));
const navAboard=h=>!!(h&&h.mercs&&h.mercs.some(m=>m&&m.role==='navigator'&&m.st==='ok'));
function navStep(h){if(!h||!h.S)return;const on=navAboard(h)&&h.alive;if(on&&!h.S.navOn){const f=navF();h.S.fuel*=f;h.S.navOn=f}else if(!on&&h.S.navOn){h.S.fuel/=h.S.navOn;h.S.navOn=0}}
function updNav(dt){if(!G||state!=='play')return;navStep(HL)}
function navHTML(){const h=HL;if(!h||!navAboard(h))return'';return `<div class="item"><b>${th('nav.title')}</b> ${chip(th('nav.save',{n:Math.round((1-navF())*100)}),'#9fe6a0')}<p class="small">${th('nav.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+navHTML()}
