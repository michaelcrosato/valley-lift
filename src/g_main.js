// ---------------------------------------------------------------- game state, the camera and the main loop
function newWorld(){G={ents:[],shots:[],eshots:[],fshots:[],missiles:[],flares:[],wrecks:[],comms:[],offers:[],mission:null,respawnCamp:[],later:[],prov:{},raid:null,siege:null,market:null,
  hurt:0,shake:0,lock:0,launch:0,crashT:0,gunT:0,prompt:null,banner:null,t:0,dryT:0,service:false,warned:{},tip:0,saveT:0,dayN:0,crashShown:false,boardT:0};
  for(const c of camps())spawnCampDefences(c);
  const b=SITE.base;for(let i=0;i<3;i++){const[x,z]=local(b,-38+i*5,24);const e=infantry(x,z,'f');e.st='idle';e.fac='you';e.ry=b.a+Math.PI*.5;G.ents.push(e)}
  spawnBaseGuns()}
function beginCareer(fresh){auInit();UI.stack=[];newWorld();applyCareer();HL=spawnVehicle(activeVeh());HL.rpm=HL.kind==='heli'?.3:HL.rpm;G.dayN=CAR.day;genOffers();closeAll();state='play';
  CAM.eye=[HL.x+30,HL.y+12,HL.z+30];refreshTouch();showTouch();
  if(fresh){radio('ops','ops.intro',{name:CAR.pilot.name});G.later.push({t:9,fn:()=>radio('ops','ops.intro2')});G.tip=34}
  else radio('ops','ops.welcome_back',{day:CAR.day});saveCareer()}
function toTitle(){if(CAR){syncVeh();saveCareer()}state='title';HL=null;newWorld();UI.stack=[];openScreen('title');showTouch()}
const atBase=()=>HL&&Math.hypot(HL.x-SITE.base.x,HL.z-SITE.base.z)<420;
const stranded=()=>!!HL&&HL.alive&&HL.onGround&&(HL.fuel<.03||HL.engHP<=0||HL.tailHP<=0);
// bring the active vehicle back to base, fixed, for a fee. A stranded crew comes with it
function respawn(cost){const old=HL,keep=old&&old.alive?old.mercs.slice():[];if(old&&old.alive&&G.mission&&(old.troops+old.surv+old.crates)>0)abandon();
  if(cost)money(-cost);const g=activeVeh();g.hull=vstats(g).hull;g.fuel=Math.max(g.fuel,.6);if(!old||!old.alive){g.fuel=1}
  HL=spawnVehicle(g);HL.mercs=keep;holdFit();HL.rpm=HL.kind==='heli'?.6:HL.rpm;G.crashT=0;G.crashShown=false;G.missiles=[];G.eshots=[];G.lock=G.launch=0;G.hurt=0;
  radio('ops',cost?'ops.recovered_cost':'ops.recovered',{veh:vehName(g.v),cr:nf(cost||0)});refreshTouch();saveCareer()}
function switchVehicle(){syncVeh();const g=activeVeh();const keep=HL&&HL.alive?HL.mercs.slice():[];HL=spawnVehicle(g);HL.mercs=keep;holdFit();G.crashShown=false;refreshTouch();showTouch();radio('ops','ops.switched',{veh:vehName(g.v)})}
// squad members on duty climb aboard whenever you sit at the base with free seats
function boardSquadAtBase(dt){const h=HL;if(!h.alive||!atBase()||!h.onGround||h.landT<1.5)return;G.boardT-=dt;if(G.boardT>0)return;G.boardT=2;
  const free=h.S.seats-paxN(h);if(free<=0)return;const want=squad().filter(m=>!h.mercs.includes(m)).slice(0,free);if(!want.length)return;
  for(const m of want)h.mercs.push(m);SFX.board&&SFX.board();radio('ops','ops.squad_boarded',{count:want.length})}
// camera: chase, far chase and the seat. Built from the vehicle's forward direction so it stays behind at any heading
function updCam(dt){const h=HL;
  if(state==='title'||!h){const t=performance.now()/1000*.035,b=SITE.base,p=b.pads[0]||{x:b.x,z:b.z,y:b.h};CAM.tgt=[p.x,p.y+3.2,p.z];const ex=p.x+Math.cos(t)*34,ez=p.z+Math.sin(t)*34;CAM.eye=[ex,Math.max(p.y+9,groundAt(ex,ez)+4),ez];CAM.up=[0,1,0];CAM.fov=.85;CAM.dist=34;return}
  if(!h.alive){const w=G.wrecks[G.wrecks.length-1]||h;CAM.tgt=[w.x,w.y+2,w.z];const a=CAM.yaw+G.crashT*.15;CAM.eye=[w.x-Math.sin(a)*40,w.y+18,w.z+Math.cos(a)*40];CAM.up=[0,1,0];CAM.dist=40;return}
  const car=h.kind==='car';let f;if(car)f=fwdOf(h.tyaw);else{const l=Math.hypot(h.az[0],h.az[2])||1;f=[-h.az[0]/l,0,-h.az[2]/l]}
  const want=Math.atan2(f[0],-f[2]);
  if(SET.cam===2){const M=heliMatrix(h),P=(x,y,z)=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]];
    if(car){const y=h.v==='ironside'?3.3:h.v==='bulwark'?3.2:2.9;CAM.eye=[h.x,h.y+y,h.z];CAM.tgt=[h.x+f[0]*30,h.y+y+Math.tan(h.tpitch)*30,h.z+f[2]*30];CAM.up=[0,1,0]}
    else if(h.kind==='plane'){CAM.eye=P(0,1.05,-1.1);CAM.tgt=P(0,.9,-30);CAM.up=h.ay.slice()}
    else{const s=h.sc;CAM.eye=P(0,.62*s,-3.9*s);CAM.tgt=P(0,.25*s,-30);CAM.up=h.ay.slice()}
    CAM.fov=lerp(CAM.fov,1.2,Math.min(1,dt*4));CAM.yaw=want;CAM.dist=0;return}
  const big=h.kind==='heli'?h.sc:1,D=(SET.cam===1?44:car?15:h.kind==='plane'?26:23)*big,Hh=(SET.cam===1?13:car?5.5:6.5)*big;
  CAM.yaw+=angd(want,CAM.yaw)*Math.min(1,dt*(car?4:2.6));
  const sp=Math.hypot(h.vx,h.vz),d=D+sp*.06,sx=Math.sin(CAM.yaw),cz=Math.cos(CAM.yaw);let ex=h.x-sx*d,ez=h.z+cz*d,ey=h.y+Hh+(car?Math.max(0,-h.tpitch)*6:0);
  const gy=groundAt(ex,ez)+2.5;if(ey<gy)ey=gy;
  CAM.eye=[lerp(CAM.eye[0],ex,Math.min(1,dt*7)),lerp(CAM.eye[1],ey,Math.min(1,dt*5)),lerp(CAM.eye[2],ez,Math.min(1,dt*7))];
  if(Math.hypot(CAM.eye[0]-ex,CAM.eye[2]-ez)>80)CAM.eye=[ex,ey,ez];
  const ahead=car?22:8,ty=h.y+1.8+(car?Math.tan(h.tpitch)*ahead:0);CAM.tgt=[h.x+sx*ahead,ty,h.z-cz*ahead];CAM.up=[0,1,0];
  CAM.fov=lerp(CAM.fov,1.02+sstep((sp-30)/40)*.12,Math.min(1,dt*3));CAM.dist=d}
function update(dt,inp){const h=HL;G.t+=dt;
  if(h.kind==='heli'){h.rot+=h.rpm*TAU*4.9*dt;h.trot+=h.rpm*TAU*24*dt}else if(h.kind==='plane')h.rot+=h.rpm*TAU*14*dt;
  if(inp.fire&&h.alive&&h.S.gun){G.gunT-=dt;const rof=h.S.gun.rof*(h.S.rof||1);while(G.gunT<=0){G.gunT+=1/rof;fireGun(h)}}else G.gunT=0;
  G.dryT=Math.max(0,G.dryT-dt);G.lock=0;
  updShots(dt);updEnemyFire(dt);updEnts(dt);updMission(dt);updService(dt);updCamps(dt);updEvents(dt);updCareer(dt);updTrade(dt);updLeaders(dt);updWorld(dt);updPrison(dt);updRival(dt);updGoals(dt);updSalv(dt);updDiplo(dt);updTeams(dt);updRumour(dt);updFares(dt);updPirate(dt);updSOS(dt);updRace(dt);updBounty(dt);updLoan(dt);updRecon(dt);updProtect(dt);updHostage(dt);updMole(dt);updFolk(dt);updRet(dt);updPoi(dt);updFire(dt);updSeason(dt);updVote(dt);updDefect(dt);updWear(dt);updLift(dt);updSteal(dt);updFatigue(dt);updFarp(dt);updPros(dt);updSchool(dt);updMuster(dt);updWorks(dt);updMed(dt);updCustoms(dt);updTour(dt);updDream(dt);updChart(dt);updSky(dt);updMail(dt);updAval(dt);updWild(dt);updDayNight(dt);updDark(dt);updLights(dt);updWind(dt);updHeat(dt);updRadio(dt);updNoise(dt);updFest(dt);updHoist(dt);updBeam(dt);updLost(dt);updFlood(dt);updSpray(dt);updLine(dt);updDust(dt);updBarge(dt);updCapsule(dt);updTurbine(dt);updBallot(dt);updHook(dt);updFireworks(dt);updSurvey(dt);updTorch(dt);updEggs(dt);updThief(dt);updPigeons(dt);updLamp(dt);updSamples(dt);updVent(dt);updHut(dt);updAirship(dt);updIceCamp(dt);updSkywrite(dt);updSleeve(dt);updRPilot(dt);updDryPlane(dt);updJailbreak(dt);updSmoke(dt);updDoctor(dt);updRiverCar(dt);updLeaflet(dt);updSearch(dt);updConcert(dt);updRush(dt);updPetals(dt);updWire(dt);updLostPlane(dt);updHorse(dt);updSpire(dt);updLanterns(dt);updSound(dt);updMeteor(dt);updStatue(dt);updRegatta(dt);updCrevasse(dt);updGeyser(dt);updHermit(dt);updTreasure(dt);updEagle(dt);updBungee(dt);updGlider(dt);updFront(dt);updWitness(dt);updSink(dt);updJam(dt);updRelay(dt);updMirror(dt);updDawn(dt);updBullion(dt);updDam(dt);updMonster(dt);updRunaway(dt);updRainbow(dt);updCherry(dt);updBear(dt);updCores(dt);updTail(dt);updDarkRoad(dt);updArch(dt);updCranes(dt);updCheckRide(dt);updLandRush(dt);updRoofFire(dt);updMarathon(dt);updFossil(dt);updSnowRoof(dt);updRiverSwim(dt);updSkiTow(dt);updPilotLine(dt);updSpotter(dt);updCanopy(dt);updHutHalves(dt);updPeakRace(dt);updFuelTrial(dt);updTalks(dt);updKnifeRidge(dt);updWreck(dt);updMinefield(dt);updClosedSky(dt);updCurfew(dt);updWingman(dt);updDoorGun(dt);updSmokeClouds(dt);updLoader(dt);updNav(dt);updMagpie(dt);updGunHeat(dt);updPatch(dt);updSuppress(dt);updHowl(dt);updSniper(dt);updGrenade(dt);updWithdraw(dt);updDownwash(dt);updOfficer(dt);updRadioOp(dt);updDugIn(dt);updRout(dt);updAid(dt);updBirds(dt);updMet(dt);updFuelQ(dt);updFloats(dt);updHerd(dt);updJump(dt);updRail(dt);updRate(dt);updSeed(dt);updLogs(dt);updWolves(dt);updFilm(dt);updPoach(dt);updDig(dt);updBalloon(dt);updMast(dt);updFrost(dt);updTag(dt);updVFog(dt);updSki(dt);updSf(dt);updIce(dt);updNDrop(dt);updBanner(dt);updHunt(dt);updHive(dt);updRope(dt);updShow(dt);updLcs(dt);updHgt(dt);updLook(dt);updFish(dt);updWash(dt);updHay(dt);updSquall(dt);updObs(dt);updLf(dt);updHunt2(dt);updQuake(dt);updRoad(dt);updRustle(dt);updOutbreak(dt);updCist(dt);updGlide(dt);updSiege(dt);updPx(dt);updDf(dt);updLodge(dt);updCensus(dt);updEclipse(dt);updWalk(dt);updBlow(dt);updBorder(dt);updRepo(dt);updRapids(dt);updOrgan(dt);updTwister(dt);updClimb(dt);updStill(dt);updAurora(dt);updBoom(dt);updSlide(dt);updHail(dt);updCrash(dt);updRansom(dt);updRegrow(dt);updFerry(dt);updCave(dt);updGale(dt);updCircus(dt);updThinIce(dt);updWeir(dt);updRally(dt);updFestIce(dt);updPipe(dt);updBell(dt);updFirebug(dt);updStar(dt);updCornice(dt);updCircle(dt);updElope(dt);updPaint(dt);updUnderBr(dt);updFormation(dt);updRadar(dt);updDust(dt);updParticles(dt);boardSquadAtBase(dt);
  for(const e of G.ents){if(e.k==='crate'&&e.life){e.life-=dt;if(e.life<=0)e.gone=true}if(e.k==='sol'&&e.life){e.life-=dt;if(e.life<=0)e.gone=true}}
  G.ents=G.ents.filter(e=>!e.gone);
  if(CAR.day!==G.dayN){G.dayN=CAR.day;genOffers(true);radio('ops','ops.new_day',{day:CAR.day})}
  // rotor wash: dust on land, spray on water
  if(h.alive&&h.kind==='heli'&&h.rpm>.5){const g=groundAt(h.x,h.z),rh=h.y-g,k=clamp(1-rh/(26*h.sc),0,1)*h.rpm*(.3+h.col);if(k>0&&Math.random()<k*1.6){const wet=terrH(h.x,h.z)<WATER;
    for(let i=0;i<3;i++){const a=rnd(0,TAU),r=rnd(4,12)*h.sc,x=h.x+Math.cos(a)*r,z=h.z+Math.sin(a)*r,y=groundAt(x,z)+.4,sp=rnd(8,16)*k;
      if(wet)emit(x,y,z,Math.cos(a)*sp,rnd(1,4),Math.sin(a)*sp,rnd(.8,1.6),1,5,.62,.66,.68,1.2,2,1);else emit(x,y,z,Math.cos(a)*sp,rnd(.5,2.5),Math.sin(a)*sp,rnd(1.2,2.4),1.2,6,.34,.29,.22,1,2,.2)}}}
  // dust behind ground vehicles
  if(h.alive&&h.kind==='car'&&Math.abs(h.spd)>6&&Math.random()<dt*12){const f=fwdOf(h.yaw);emit(h.x-f[0]*3,h.y+.4,h.z-f[2]*3,rnd(-1,1),rnd(.5,1.5),rnd(-1,1),rnd(1,2),1,4,.34,.29,.22,.7,2,.3)}
  // damage smoke and fire
  const hp=h.hull/h.S.hull;if(h.alive&&(hp<.55||!h.eng)){const k=(.55-hp)/.55;if(Math.random()<dt*(6+k*20)){const x=h.x+h.ay[0]*1.4+h.az[0]*1.8,y=h.y+h.ay[1]*1.4,z=h.z+h.az[2]*1.8;
    emit(x,y,z,h.vx*.3+rnd(-1,1),h.vy*.3+rnd(1,2),h.vz*.3+rnd(-1,1),rnd(1.5,3),.6,4,.12,.11,.1,1,2,-.5);if(hp<.25)emit(x,y,z,h.vx*.5,h.vy*.5,h.vz*.5,.35,.8,1.6,1,1,1,1,1,-1)}}
  for(const w of G.wrecks){w.t+=dt;if(w.t<60&&!w.water&&Math.random()<dt*10)emit(w.x+rnd(-2,2),w.y+1.5,w.z+rnd(-2,2),rnd(-1,1),rnd(3,6),rnd(-1,1),rnd(4,7),2,9,.1,.095,.09,.5,2,-.6);
    if(w.t<25&&!w.water&&Math.random()<dt*8)emit(w.x+rnd(-1.5,1.5),w.y+1,w.z+rnd(-1.5,1.5),0,2,0,.7,1.2,2.4,1,1,1,1,1,-2)}
  if(G.wrecks.length>6)G.wrecks.shift();
  for(const c of G.comms)c.age+=dt;G.comms=G.comms.filter(c=>c.age<c.dur);
  if(G.prompt){G.prompt.age+=dt;if(G.prompt.age>3.5)G.prompt=null}if(G.banner){G.banner.age+=dt;if(G.banner.age>G.banner.dur)G.banner=null}
  if(G.tip>0)G.tip-=dt;
  if(!h.alive){G.crashT+=dt;if(G.crashT>2.5&&!G.crashShown){G.crashShown=true;openScreen('crash',{live:true,noBack:true})}}
  G.hurt=Math.max(0,G.hurt-dt*.8);G.shake=Math.max(0,G.shake-dt*1.5);
  if(h.alive){const w=G.warned;if(h.fuel<.25&&!w.f1){w.f1=1;radio('pilot','pilot.fuel_25')}if(h.fuel<.1&&!w.f2){w.f2=1;radio('pilot','pilot.fuel_10')}if(h.fuel>.5)w.f1=w.f2=0;
    if(h.fuel<=0&&h.eng){h.eng=false;radio('pilot',h.kind==='heli'?'pilot.fuel_out':'pilot.fuel_out_other')}
    if(stranded()&&!w.st){w.st=1;radio('ops','ops.stranded')}if(!stranded())w.st=0;
    if(Math.max(Math.abs(h.x),Math.abs(h.z))>MAPR+250&&!G.prompt)G.prompt={k:'ui.leaving',age:0}}
  G.saveT+=dt;if(G.saveT>45){G.saveT=0;syncVeh();saveCareer()}}
let last=performance.now(),acc=0;const STEP=1/120;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  try{const inp=gatherInput(dt);
    if(state==='play'&&HL){acc+=dt;let n=0;while(acc>=STEP&&n<14){if(HL.alive)stepVehicle(HL,STEP,inp);acc-=STEP;n++}if(n>=14)acc=0;update(dt,inp)}
    else updParticles(dt*(state==='title'?1:0));
    const fx=HL?HL.x:SITE.base.x,fz=HL?HL.z:SITE.base.z;updTerrain(fx,fz,false);
    updCam(dt);render(dt);drawHUD(dt);updAudio(dt,CAM.dist)}
  catch(err){console.error(err);if(!G.err){G.err=1;const c=$('nogl');c.querySelector('h2').textContent=t('m.error');c.querySelector('p').textContent=String(err&&err.message||err).slice(0,240);c.classList.remove('hidden')}}}
// boot
setLang(pickLang());buildSites();newWorld();buildMapImage();updTerrain(SITE.base.x,SITE.base.z,true);
openScreen('title');requestAnimationFrame(t=>{last=t;frame(t)});
