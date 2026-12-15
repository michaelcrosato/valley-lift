// ---------------------------------------------------------------- the Magpie: a white air-ambulance helicopter with a stretcher bay. Crew riding in it patch their wounds on the way home
const MG_RATE=.5;
// a medic riding along patches the others up in flight too, and twice as well with the Magpie's stretcher bay
const MG_MED=.25;
function mgRate(h){if(!h||!h.mercs||!VEH[h.v])return 0;const w=!!VEH[h.v].ward,med=h.mercs.some(m=>m&&m.role==='medic'&&m.st==='ok');return (w?MG_RATE:0)+(med?MG_MED*(w?2:1):0)}
function mgStep(h,dt){if(!h||!h.alive)return 0;const r=mgRate(h);if(!r)return 0;let n=0;for(const m of h.mercs){if(m&&m.st==='ok'&&m.hp>0&&m.hp<100){m.hp=Math.min(100,m.hp+dt*r);n++}}return n}
function updMagpie(dt){if(!G||state!=='play')return;mgStep(HL,dt)}
function mgHTML(){const h=HL,r=mgRate(h);if(!r)return'';return `<div class="item"><b>${th('mg.title')}</b> ${chip(th('mg.rate',{n:Math.round(r*60)}),'#9fe6a0')}<p class="small">${th('mg.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+mgHTML()}
