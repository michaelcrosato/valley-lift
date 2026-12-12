// ---------------------------------------------------------------- sky hazards: lightning in storms and rotor icing up high in the cold
const SKYUP={bond:{k:'skyb',cr:1800},deice:{k:'skyi',cr:2200}};
function iceCond(h){if(!h)return false;const w=seasonOf()==='winter',st=wevOn('storm');return (w&&h.y>320)||(st&&h.y>460)||(w&&st&&h.y>240)}
function skyStrike(h){const g=h.g;G.flash=1.6;SFX.boom&&SFX.boom(.7);rumble(.9,.5);const hull=(h.S&&h.S.hull)||100;hurt(h,hull*rnd(.05,.11)*(g&&g.bond?.5:1),'hard');
  if(g&&typeof wrAdd==='function')wrAdd(g,'eng',g.bond?rnd(2,5):rnd(6,14));emit(h.x,h.y+2,h.z,0,1,0,1.6,.9,.95,1,1,1,.6,6,-1);
  for(const m of(h.mercs||[]))m.mood=clamp((m.mood||50)-3,0,100);CAR.st.struck=(CAR.st.struck||0)+1;logE('log.sky_struck');radio('pilot','pilot.sky_struck');G.skyT=12}
function skyGround(){if(!CAR||CAR.fire||typeof fireStart!=='function'||seasonFireK()<=0)return;const s=pick(SITES.filter(x=>x.type==='town'));if(!s)return;const F=fireStart(s);if(F){radio('ops','ops.sky_fire',{place:siteName(s.id)})}}
function updSky(dt){const h=HL;if(!G||!CAR||state!=='play')return;G.skyT=Math.max(0,(G.skyT||0)-dt);
  const st=wevOn('storm');if(st&&Math.random()<dt*.0025*seasonFireK()&&!G.skyFire){G.skyFire=1;skyGround()}if(!st)G.skyFire=0;
  if(!h||!h.alive||h.kind!=='heli')return;const g=h.g,agl=h.y-terrH(h.x,h.z);
  if(st&&!h.onGround&&agl>60&&!(G.skyT>0)){const r=(.003+clamp((agl-60)/400,0,1.5)*.02)*(g&&g.bond?.4:1);if(Math.random()<dt*r)skyStrike(h)}
  let ice=G.ice||0;if(!h.onGround&&iceCond(h))ice+=dt*.011*(g&&g.deice?.3:1)*(st?1.6:1);else ice-=dt*(h.y<250||h.onGround?.06:.02);G.ice=ice=clamp(ice,0,1);
  if(ice>0&&!h.onGround){h.vy-=GRAV*.4*ice*dt;const k=1-.12*ice*dt;h.vx*=k;h.vz*=k}
  if(ice>.3&&!G.iceW1){G.iceW1=1;radio('pilot','pilot.ice_1')}if(ice>.7&&!G.iceW2){G.iceW2=1;radio('pilot','pilot.ice_2');CAR.st.iced=(CAR.st.iced||0)+1}if(ice<.15){G.iceW1=G.iceW2=0}}
function skyHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let h=`<div class="item"><b>${th('sky.title')}</b>`;
  for(const id in SKYUP){const u=SKYUP[id];h+=g[id]?`<p class="small">${th('sky.has_'+id)}</p>`:`<p class="small">${th('sky.what_'+id)}</p>`+B(th('sky.buy_'+id,{cr:nf(u.cr)}),()=>{if(!canPay(u.cr))return toast(t('sky.cash'));money(-u.cr);g[id]=1;logE('log.sky_buy_'+id);saveCareer();renderUI()},{k:u.k,off:!canPay(u.cr)})}
  return h+'</div>'}
function skyPilotHTML(){const s=CAR.st||{};const ice=G&&G.ice?Math.round(G.ice*100):0;if(!s.struck&&!s.iced&&!ice)return'';return `<div class="item"><b>${th('sky.title')}</b> ${s.struck?chip(th('sky.struck',{count:s.struck}),'#ffd27a'):''} ${s.iced?chip(th('sky.iced',{count:s.iced}),'#9fd8ff'):''}${ice?`<p class="small">${th('sky.ice_now',{n:ice})}</p>`+barH(ice/100,'#9fd8ff'):''}</div>`}
{const gg=TAB.garage;TAB.garage=()=>gg()+skyHTML()}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+skyPilotHTML()}
