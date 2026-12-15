// ---------------------------------------------------------------- suppression: rounds landing close make riflemen keep their heads down. They fire less often and less accurately until the fire stops. A gunner aboard makes every burst count for more
// gun crews behind a shield duck too, but only half as readily
const SUP_GUN=.5,SUP_R={g:6,r:14},SUP_ADD={g:.35,r:1.2},SUP_MAX=3,SUP_FADE=.6,SUP_PIN=1;
function supGain(){const h=HL;return (h&&h.mercs&&h.mercs.some(m=>m&&m.role==='gunner'&&m.st==='ok')?1.3:1)*(1+pstat('pin'))}
function supAt(x,y,z,k){if(!G)return 0;const g=k==='g'?'g':'r',R=SUP_R[g],add=SUP_ADD[g]*supGain();let n=0;
  for(const e of G.ents){const gun=e.k==='aa'||e.k==='tech';if((e.k!=='inf'&&!gun)||e.hp<=0||!entHostile(e))continue;const d=Math.hypot(e.x-x,e.z-z);if(d>R||Math.abs(e.y-y)>R)continue;
    const was=(e.sup||0)>=SUP_PIN;e.sup=Math.min(SUP_MAX,(e.sup||0)+add*(1-d/R*.5)*(gun?SUP_GUN:1));n++;if(!was&&e.sup>=SUP_PIN&&CAR){CAR.supN=(CAR.supN||0)+1;if(!G.supSaid){G.supSaid=1;radio('pilot','pilot.sup_pin')}}}return n}
// fire rate and spread for a rifleman: pinned riflemen shoot about a third as often, and wider
function supK(e){return (e.sup||0)>=SUP_PIN?.35:1}
function supSpread(e){return Math.min(SUP_MAX,e.sup||0)*.6}
function updSuppress(dt){if(!G||state!=='play')return;for(const e of G.ents)if(e.sup>0)e.sup=Math.max(0,e.sup-dt*SUP_FADE)}
function supHTML(){if(!CAR||!CAR.supN)return'';return `<div class="item"><b>${th('sup.title')}</b> ${chip(th('sup.n',{n:nf(CAR.supN)}),'#c8d0ff')}<p class="small">${th('sup.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+supHTML()}
// a pinned rifleman who goes down is likelier to give up: the surrender roll gets a second try
{const ms=maybeSurrender;maybeSurrender=function(e){ms(e);if(!e.surr&&(e.sup||0)>=SUP_PIN){CAR.supS=(CAR.supS||0)+1;ms(e)}}}
// your squad on the ground keeps heads down too: each volley at a rifleman pins it a little, a gunner's longer bursts twice as much
const SUP_SQUAD=.3;
function supSquad(t,m){if(!t||t.k!=='inf'||t.hp<=0||!m)return 0;const was=(t.sup||0)>=SUP_PIN;t.sup=Math.min(SUP_MAX,(t.sup||0)+SUP_SQUAD*(m.role==='gunner'?2:1)*(1+pstat('pin')));if(!was&&t.sup>=SUP_PIN&&CAR)CAR.supN=(CAR.supN||0)+1;return t.sup}
