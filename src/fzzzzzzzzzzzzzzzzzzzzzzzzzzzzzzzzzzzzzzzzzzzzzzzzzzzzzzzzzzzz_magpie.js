// ---------------------------------------------------------------- the Magpie: a white air-ambulance helicopter with a stretcher bay. Crew riding in it patch their wounds on the way home
const MG_RATE=.5;
function mgStep(h,dt){if(!h||!h.alive||!VEH[h.v]||!VEH[h.v].ward||!h.mercs)return 0;let n=0;for(const m of h.mercs){if(m&&m.st==='ok'&&m.hp>0&&m.hp<100){m.hp=Math.min(100,m.hp+dt*MG_RATE);n++}}return n}
function updMagpie(dt){if(!G||state!=='play')return;mgStep(HL,dt)}
