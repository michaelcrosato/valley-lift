// ---------------------------------------------------------------- hot barrels: the heavy and rotary guns heat up in long bursts. Let one cook and it stops firing until it cools. A water-cooled gun never does
const GH_COOL=.12,GH_LOCK=3;
// a gunner riding along swaps and cools the barrels, so they come back faster
const ghCool=h=>GH_COOL*(h&&h.mercs&&h.mercs.some(m=>m&&m.role==='gunner'&&m.st==='ok')?1.5:1);
function ghStep(h,dt){if(!h)return;h.gh=Math.max(0,(h.gh||0)-dt*ghCool(h));if(h.ghL>0)h.ghL=Math.max(0,h.ghL-dt)}
function ghShot(h){const W=h&&h.S&&h.S.gun;if(!W||!W.heat)return;h.gh=(h.gh||0)+W.heat*(h.S.fx&&h.S.fx.cold?.5:1);if(h.gh>=1){h.gh=.6;h.ghL=GH_LOCK;if(h===HL)G.prompt={k:'ui.gh_hot',age:0}}}
{const fg=fireGun;fireGun=function(h){if(h&&h.ghL>0){if(h===HL&&G)G.prompt={k:'ui.gh_hot',age:0};return}const a=h?h.gun:0;const r=fg.apply(this,arguments);if(h&&h.gun<a)ghShot(h);return r}}
function updGunHeat(dt){if(!G||state!=='play')return;ghStep(HL,dt)}
function ghHTML(){const h=HL,W=h&&h.S&&h.S.gun;if(!W||!W.heat)return'';const p=Math.round((h.gh||0)*100);return `<div class="item"><b>${th('gh.title')}</b> ${chip(h.ghL>0?th('gh.locked'):th('gh.level',{n:p}),h.ghL>0?'#ff6a5a':p>70?'#ffd35a':'#9effb0')}<p class="small">${th('gh.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+ghHTML()}
