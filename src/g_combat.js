// ---------------------------------------------------------------- radio, weapons, enemies, your crew on the ground and loot
FAC.you={col:'#f2f5ef',rgb:[.95,.96,.9]};
function whoName(w){if(w==='ops')return t('who.ops');if(w==='pilot')return CAR?CAR.pilot.name:t('who.pilot');if(w&&w.startsWith('fac:'))return t('who.fac',{fac:facName(w.slice(4))});if(w==='rv')return t('who.rv',{name:rvBoss(),co:rvCo()});if(w&&w.startsWith('ldr:'))return t('who.ldr',{name:ldrName(w.slice(4)),fac:facName(w.slice(4))});if(w&&w.startsWith('m:'))return w.slice(2);return t('who.'+w)}
// a line on the radio. The radio operator and the pilot have lines for each attitude where it matters
function radio(who,id,v){if(!G)return;const att=CAR?CAR.pilot.att:'steady';let key=id;if(GL.lines[id+'_'+att])key=id+'_'+att;
  const text=t(key,v),c={who:whoName(who),w:who,text,age:0,dur:Math.max(5,text.length*.065),id:(G.cid=(G.cid||0)+1)};G.comms.push(c);if(G.comms.length>4)G.comms.shift();SFX.radio&&SFX.radio();uiRadio(c)}
function toast(text,tone){if(!G)return;uiToast(text,tone)}
function rumble(s,d){if(!SET.haptics||LASTDEV!=='pad')return;try{const h=window.AIHubSettings;if(h&&(h.vibration===false||h.vibration===0))return}catch(e){}try{const p=activePad();const a=p&&p.vibrationActuator;if(a&&a.playEffect)a.playEffect('dual-rumble',{duration:Math.round(d*1000),strongMagnitude:clamp(s,0,1),weakMagnitude:clamp(s*.8+.1,0,1)}).catch(()=>{})}catch(e){}}
const segSphere=(x0,y0,z0,x1,y1,z1,cx,cy,cz,r)=>{const dx=x1-x0,dy=y1-y0,dz=z1-z0,fx=x0-cx,fy=y0-cy,fz=z0-cz,dd=dx*dx+dy*dy+dz*dz;
  const t=dd>0?clamp(-(fx*dx+fy*dy+fz*dz)/dd,0,1):0,px=fx+dx*t,py=fy+dy*t,pz=fz+dz*t;return px*px+py*py+pz*pz<r*r};
// who counts as an enemy right now
const isTgt=e=>e.hp>0&&(e.k==='rh'||e.k==='aa'||e.k==='sam'||e.k==='inf'||e.k==='tech'||e.k==='truck');
function entHostile(e){if(e.rival)return !!(CAR&&CAR.rv&&CAR.rv.war);if(!e.fac||e.fac==='you')return false;if(e.raid||e.hunt||e.bh)return true;if(hostileTo(e.fac))return true;if(e.site&&G.prov[e.site]>0)return true;if(e.grp&&G.prov[e.grp]>0)return true;return false}
function provoke(e){const key=e.site||e.grp;if(!key||G.prov[key]>0)return;G.prov[key]=420;if(e.fac&&e.fac!=='you'&&!hostileTo(e.fac)){addRep(e.fac,-7);radio('fac:'+e.fac,'fac.fired_on',{fac:facName(e.fac)})}}
// aiming: the gun points along the nose (helicopters and planes) or along the turret (cars)
function aimBase(h){if(h.kind==='car'){const cp=Math.cos(h.tpitch);return[Math.sin(h.tyaw)*cp,Math.sin(h.tpitch),-Math.cos(h.tyaw)*cp]}return nrm([-h.az[0]-h.ay[0]*.04,-h.az[1]-h.ay[1]*.04,-h.az[2]-h.ay[2]*.04])}
function muzzle(h){if(h.kind==='car'){const d=aimBase(h),top=h.v==='mule'||h.v==='hare'||h.v==='jackal'?2.2:h.v==='ironside'?2.6:2.8;return[h.x+d[0]*2.6,h.y+top+d[1]*2.6,h.z+d[2]*2.6]}
  const r=h.kind==='plane'?5:6.4*h.sc;return[h.x-h.ay[0]*(h.kind==='plane'?.2:1)-h.az[0]*r,h.y-h.ay[1]*(h.kind==='plane'?.2:1)-h.az[1]*r,h.z-h.ay[2]*(h.kind==='plane'?.2:1)-h.az[2]*r]}
// aim help: snaps a little toward the nearest enemy inside a cone
function assistTgt(h,cone,range){const d=aimBase(h),[mx,my,mz]=muzzle(h);let best=null,bs=cone;
  for(const e of G.ents){if(!isTgt(e)||!entHostile(e))continue;const dx=e.x-mx,dy=e.y+1.2-my,dz=e.z-mz,l=Math.hypot(dx,dy,dz);if(l>range||l<3)continue;
    const a=Math.acos(clamp((dx*d[0]+dy*d[1]+dz*d[2])/l,-1,1));if(a<bs){bs=a;best=e}}return best}
function gunDir(h){let d=aimBase(h);const help=h.S.aim||(LASTDEV==='touch')||(LASTDEV==='pad'&&h.kind==='car');
  if(help){const e=assistTgt(h,h.S.aim?.09:.13,h.S.aim?1200:800);if(e){const[mx,my,mz]=muzzle(h),gv=h.S.gun?h.S.gun.spd:850,l=Math.hypot(e.x-mx,e.z-mz),tt=l/gv;
    const v=nrm([e.x+(e.vx||0)*tt-mx,e.y+1.2+GRAV*tt*tt*.5-my,e.z+(e.vz||0)*tt-mz]);d=nrm([lerp(d[0],v[0],.8),lerp(d[1],v[1],.8),lerp(d[2],v[2],.8)])}}return d}
function fireGun(h){const W=h.S.gun;if(!W)return;if(h.gun<=0){if(!G.dryT){SFX.click&&SFX.click();G.dryT=.6;G.prompt={k:'ui.out_of_ammo',age:0}}return}h.gun--;const d=gunDir(h),s=W.spread||.004;
  const[mx,my,mz]=muzzle(h);let dmg=W.dmg*h.S.dmg*(1+(G.squadBoost||0));if(Math.random()<h.S.crit)dmg*=2;
  G.shots.push({k:'g',x:mx,y:my,z:mz,vx:h.vx+(d[0]+rnd(-s,s))*W.spd,vy:h.vy+(d[1]+rnd(-s,s))*W.spd,vz:h.vz+(d[2]+rnd(-s,s))*W.spd,life:2.6,tr:(G.gunN++%3)===0,dmg,spl:(W.splash||0)*(h.S.fx.quake?1.8:1),blast:h.S.fx.blast?1:0});
  emit(mx+d[0]*.6,my+d[1]*.6,mz+d[2]*.6,h.vx,h.vy,h.vz,.05,1.1,.5+(W.splash?.5:0),3,2.2,1.2,0);if(G.gunN%2)addLight(mx,my,mz,14,[120,80,30],.05);
  emit(mx,my,mz,h.vx*.6,h.vy*.6+1,h.vz*.6,rnd(.4,.8),.3,1.6,.3,.29,.27,2,2,-1);SFX.gun&&SFX.gun();if(G.gunN%3===0)rumble(W.dmg>25?.35:.12,.06)}
function fireRocket(h){const W=h.S.pod;if(!W){G.prompt={k:'ui.no_pod',age:0};return}if(h.rkt<=0){SFX.click&&SFX.click();G.prompt={k:'ui.out_of_ammo',age:0};return}if(G.rktCD>0)return;G.rktCD=1/(W.rof||3);
  h.rkt--;h.pod^=1;const s=h.pod?1:-1;let d=gunDir(h);
  let x,y,z;if(h.kind==='car'){[x,y,z]=muzzle(h);x+=h.ax[0]*s*.8;z+=h.ax[2]*s*.8}else{const sp=h.kind==='plane'?2.6:2.25*h.sc;x=h.x+h.ax[0]*s*sp-h.ay[0]*.4-h.az[0]*1.5;y=h.y+h.ax[1]*s*sp-h.ay[1]*.4-h.az[1]*1.5;z=h.z+h.ax[2]*s*sp-h.ay[2]*.4-h.az[2]*1.5}
  const dmg=W.dmg*h.S.dmg*(Math.random()<h.S.crit?2:1);
  if(W.bomb){G.shots.push({k:'b',x,y:y-1,z,vx:h.vx,vy:h.vy-2,vz:h.vz,life:30,dmg,spl:W.splash});SFX.click&&SFX.click();return}
  const tgt=W.guided?assistTgt(h,.35,2600):null;if(W.guided&&!tgt)G.prompt={k:'ui.no_lock',age:0};
  G.shots.push({k:'r',x,y,z,d,spd:70+dot([h.vx,h.vy,h.vz],d),bx:h.vx,by:h.vy,bz:h.vz,life:7,t:0,dmg,spl:W.splash*(h.S.fx.split?1.6:1),tgt,guided:!!W.guided,smk:W.smoke?(h.S.fx.veil?2:1):0});SFX.rocket&&SFX.rocket();rumble(.5,.12);
  for(let i=0;i<6;i++)emit(x,y,z,rnd(-3,3)+h.vx,rnd(-1,3)+h.vy,rnd(-3,3)+h.vz,rnd(.8,1.6),.8,4,.5,.48,.45,1.5,2,-1)}
function fireFlares(h){if(h.flr<=0){SFX.click&&SFX.click();return}if(G.flrCD>0)return;G.flrCD=.5;h.flr--;SFX.flare&&SFX.flare();rumble(.2,.1);
  const fe=h.S.fe||.75;
  if(h.kind==='car'){for(let i=0;i<10;i++)emit(h.x+rnd(-4,4),h.y+1,h.z+rnd(-4,4),rnd(-3,3),rnd(1,3),rnd(-3,3),rnd(4,8),4,14,.8,.8,.78,.6,2,-.2);G.smokeT=8;return}
  for(let i=0;i<4;i++){const s=i%2?1:-1;G.flares.push({x:h.x-h.ay[0]*1.2,y:h.y-1.2,z:h.z,vx:h.vx+h.ax[0]*s*rnd(8,16)+rnd(-3,3),vy:h.vy-rnd(2,6),vz:h.vz+h.ax[2]*s*rnd(8,16)+rnd(-3,3),life:rnd(3.2,4.2)})}
  for(const m of G.missiles)if(m.tgt==='heli'&&Math.random()<fe){m.tgt=G.flares[G.flares.length-1-(Math.random()*4|0)]}}
// how much nearer a target seems to one of your crew: modules make some targets matter more
function tgtK(m,f){return 1}
// damage to things on the ground
function hitEnt(e,n,me){if(e.hp<=0)return;if(me&&e.rival)rivalHit(e);if(me&&e.fac&&!entHostile(e))provoke(e);e.hp-=n;e.fl=.12;if(me&&e.site)G.prov[e.site]=Math.max(G.prov[e.site]||0,G.prov[e.site]>0?420:0);
  if(e.hp>0)return;e.hp=0;const h=HL;if(e.rival)rivalDown(e);
  if(e.k==='inf'||e.k==='sol'){e.dead=1;if(me)maybeSurrender(e);emit(e.x,e.y+1,e.z,0,1,0,1.2,.6,2,.3,.28,.26,1.5,2,-1)}
  else{boom(e.x,e.y+2,e.z,e.k==='sam'?2.6:2);SFX.boom&&SFX.boom(1);e.burn=40;salvAdd(e,e.k)}
  if(!me)return;
  CAR.st.kills++;const xp=({inf:6,aa:40,sam:60,tech:50,truck:30}[e.k]||5)+(e.sn?SN_XP:0);if(e.sn)snDown(e);addXP(xp);if(e.fac&&e.fac!=='you'&&!e.btyG)addRep(e.fac,e.k==='inf'?-.6:-2,true);
  if(h&&h.S.leech)h.hull=Math.min(h.S.hull,h.hull+h.S.leech);
  if(G.mission)missionKill(e);
  const ch={inf:.05,aa:.35,sam:.6,tech:.7,truck:.45}[e.k]||0;if(Math.random()<ch*(1+h.S.loot+pstat('loot'))||e.hunt||e.bh)dropLoot(e.x,e.z,e.hunt||e.bh?{r:Math.max(2,rollRarity(.5))}:e.k==='sam'?{boost:.4}:{})}
function splash(x,y,z,R,dmg,me){for(const e of G.ents){if(!isTgt(e)&&!(e.k==='merc'||e.k==='sol'))continue;if(e.hp<=0)continue;const d=Math.hypot(e.x-x,e.y+1.2-y,e.z-z);if(d<R+(e.r||1)){const k=clamp(1-d/(R+(e.r||1)),.3,1);
  if(e.k==='merc'){mercHit(e,dmg*k*.25);continue}hitEnt(e,dmg*k,me)}}}
function updShots(dt){G.rktCD=Math.max(0,(G.rktCD||0)-dt);G.flrCD=Math.max(0,(G.flrCD||0)-dt);
  for(const s of G.shots){const ox=s.x,oy=s.y,oz=s.z;
    if(s.k==='r'){s.t+=dt;s.spd=Math.min(s.guided?320:680,s.spd+(s.t>.12?950:0)*dt);
      if(s.guided&&s.tgt&&s.tgt.hp>0&&s.t>.2){const v=nrm([s.tgt.x-s.x,s.tgt.y+1.2-s.y,s.tgt.z-s.z]),k=Math.min(1,dt*3.5);s.d=nrm([lerp(s.d[0],v[0],k),lerp(s.d[1],v[1],k),lerp(s.d[2],v[2],k)])}
      const w=Math.sin(s.t*40)*.004;s.vx=s.d[0]*s.spd+w*s.spd;s.vy=s.d[1]*s.spd-(s.guided?0:GRAV*s.t*.5);s.vz=s.d[2]*s.spd;
      if(s.t<.12){s.vx+=s.bx;s.vy+=s.by;s.vz+=s.bz}
      emit(s.x,s.y,s.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),rnd(1.2,2.2),.5,3.4,.42,.4,.38,1.2,2,-.6);emit(s.x,s.y,s.z,0,0,0,.05,.9,.4,3,1.6,.6,0)}
    else if(s.k==='b'){s.vy-=GRAV*dt;s.vx*=1-dt*.05;s.vz*=1-dt*.05}
    else s.vy-=GRAV*dt;
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.life-=dt;
    let hit=null;for(const e of G.ents){if(hit||!isTgt(e))continue;if(segSphere(ox,oy,oz,s.x,s.y,s.z,e.x,e.y+(e.k==='inf'?.9:1.2),e.z,(e.r||1)+(s.k!=='g'?.6:.2)))hit=e}
    const gy=groundAt(s.x,s.z),wt=terrH(s.x,s.z)<WATER&&s.y<WATER;
    if(hit||s.y<gy||wt||s.life<=0){s.dead=true;if(s.life<=0&&!hit&&s.y>gy+2)continue;
      const y=hit?s.y:Math.max(gy,WATER);supAt(s.x,y,s.z,s.k);
      if(s.k!=='g'){if(s.smk)smokeCloud(s.x,y,s.z,s.smk);boom(s.x,y+.5,s.z,s.k==='b'?2.4:1.5);SFX.boom&&SFX.boom(s.k==='b'?1.2:.8);splash(s.x,y,s.z,s.spl||10,s.dmg*.7,true);if(hit)hitEnt(hit,s.dmg,true);if(!hit&&!wt)scorch(s.x,s.z);G.shake=Math.min(1.2,G.shake+.15)}
      else{if(hit){hitEnt(hit,s.dmg,true);spark(s.x,s.y,s.z,[1,.7,.35],4)}
        else if(wt){for(let i=0;i<3;i++)emit(s.x,WATER,s.z,rnd(-1,1),rnd(4,9),rnd(-1,1),rnd(.6,1),.4,1.4,.75,.8,.85,.8,2,9)}
        else{const c=.26;emit(s.x,y+.3,s.z,rnd(-2,2),rnd(2,5),rnd(-2,2),rnd(.7,1.3),.4,2.2,c,c*.9,c*.75,1.6,2,2);if(Math.random()<.3)spark(s.x,y+.2,s.z,[1,.6,.3],2)}
        if(s.spl||(s.blast&&Math.random()<.2)){boom(s.x,y+.3,s.z,.7);splash(s.x,y,s.z,s.spl||3,s.dmg*.6,true)}else splash(s.x,y,s.z,2.2,s.dmg*.35,true)}}}
  G.shots=G.shots.filter(s=>!s.dead)}
function scorch(x,z){for(let i=0;i<5;i++)emit(x+rnd(-3,3),groundAt(x,z)+.5,z+rnd(-3,3),rnd(-1,1),rnd(1,3),rnd(-1,1),rnd(3,6),2,7,.16,.15,.14,.8,2,-.4)}
// enemy rounds and missiles
const hitR=h=>h.kind==='car'?2.6:h.kind==='plane'?4:3.4*h.sc;
function updEnemyFire(dt){const h=HL;
  for(const s of G.eshots){const ox=s.x,oy=s.y,oz=s.z;s.vy-=GRAV*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.life-=dt;
    if(h.alive&&s.at!=='m'&&segSphere(ox,oy,oz,s.x,s.y,s.z,h.x,h.y+(h.kind==='car'?1.2:.2),h.z,hitR(h))){s.dead=true;hurt(h,s.dmg,'gun');spark(s.x,s.y,s.z,[1,.75,.4],5);SFX.clank&&SFX.clank();continue}
    if(s.tgt&&s.tgt.hp>0&&segSphere(ox,oy,oz,s.x,s.y,s.z,s.tgt.x,s.tgt.y+1,s.tgt.z,1.2)){s.dead=true;if(s.tgt.k==='merc')mercHit(s.tgt,s.dmg*4);else s.tgt.hp-=s.dmg*3;continue}
    if(s.life<=0||s.y<groundAt(s.x,s.z))s.dead=true}
  G.eshots=G.eshots.filter(s=>!s.dead);
  for(const f of G.flares){f.vy-=GRAV*.35*dt;f.vx*=1-dt*.8;f.vz*=1-dt*.8;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.life-=dt;
    emit(f.x,f.y,f.z,0,.5,0,rnd(.8,1.5),.3,1.8,.55,.53,.5,1,2,-1);if(f.y<groundAt(f.x,f.z))f.life=0}
  G.flares=G.flares.filter(f=>f.life>0);G.launch=0;
  for(const m of G.missiles){m.t+=dt;const sp=Math.min(340,90+m.t*220);let tx,ty,tz,tv=[0,0,0];
    if(m.tgt==='heli'){tx=h.x;ty=h.y;tz=h.z;tv=[h.vx,h.vy,h.vz]}else if(m.tgt&&m.tgt.life>0){tx=m.tgt.x;ty=m.tgt.y;tz=m.tgt.z}else{tx=m.x+m.vx;ty=m.y+m.vy;tz=m.z+m.vz}
    const dx=tx-m.x,dy=ty-m.y,dz=tz-m.z,d=Math.hypot(dx,dy,dz),tg=d/sp;const a=nrm([dx+tv[0]*tg*.9,dy+tv[1]*tg*.9,dz+tv[2]*tg*.9]);
    const c=nrm([m.vx,m.vy,m.vz]),ang=Math.acos(clamp(dot(a,c),-1,1)),turn=Math.min(1,.95*dt/Math.max(ang,1e-4));
    const nd=nrm([lerp(c[0],a[0],turn),lerp(c[1],a[1],turn),lerp(c[2],a[2],turn)]);m.vx=nd[0]*sp;m.vy=nd[1]*sp;m.vz=nd[2]*sp;
    m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;
    emit(m.x,m.y,m.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),rnd(2,3.5),.6,4.5,.6,.58,.56,1,2,-.3);emit(m.x,m.y,m.z,0,0,0,.04,1.4,.6,3,2,1,0);
    if(m.tgt==='heli'&&h.alive){G.launch=Math.max(G.launch,1-clamp(d/2000,0,1));if(h.S.fx.autoflare&&h.flr>0&&d<900&&!m.af){m.af=1;fireFlares(h)}else if(SET.autoFlare&&LASTDEV==='touch'&&h.flr>0&&d<700&&!m.af){m.af=1;fireFlares(h)}}
    const hd=h.alive?Math.hypot(h.x-m.x,h.y-m.y,h.z-m.z):1e9;
    if(hd<7.5||m.y<groundAt(m.x,m.z)||m.t>16||(m.tgt!=='heli'&&d<4)){m.dead=true;boom(m.x,m.y,m.z,1.6);SFX.boom&&SFX.boom(.9);if(hd<16)hurt(h,clamp(72*(1-hd/22),0,72)*(h.S.hull/100*.6+.4),'missile')}}
  G.missiles=G.missiles.filter(m=>!m.dead)}
// faction outposts: guns, a missile launcher and riflemen. Your own outposts get a few guards
function spawnCampDefences(s){const L=(lx,lz)=>local(s,lx,lz),fac=s.own;
  if(fac==='you'){for(let i=0;i<4;i++){const a=i/4*TAU,[x,z]=L(Math.cos(a)*20,Math.sin(a)*20);const e=infantry(x,z,'f',s.id);e.fac='you';e.st='hold';e.guard=1;G.ents.push(e)}return}
  const lv=1+(CAR?Math.min(3,Math.floor(CAR.pilot.lvl/4)):0),str=CAR?CAR.fac[fac].str:50;
  const nAA=2+(str>60?1:0)+(lv>2?1:0);
  for(let i=0;i<nAA;i++){const a=i/nAA*TAU+.5,[x,z]=L(Math.cos(a)*34,Math.sin(a)*34);G.ents.push({k:'aa',fac,site:s.id,x,y:terrH(x,z),z,hp:110+lv*25,r:2.6,yaw:rnd(0,TAU),pitch:.3,cd:rnd(1,3),burst:0,seen:false,seenT:0,fl:0,rof:0})}
  if(fac!=='relief'&&(str>35||lv>1)){const[x,z]=L(0,12);G.ents.push({k:'sam',fac,site:s.id,x,y:terrH(x,z),z,hp:140+lv*30,r:2.8,yaw:0,pitch:.5,lock:0,cd:3,seen:false,seenT:0,ammo:4+lv,fl:0})}
  for(let i=0;i<5+lv;i++){const a=rnd(0,TAU),d=rnd(15,45),[x,z]=L(Math.cos(a)*d,Math.sin(a)*d);const e=infantry(x,z,'e',s.id);e.fac=fac;G.ents.push(e)}}
function infantry(x,z,side,site){return{k:side==='e'?'inf':'sol',side,site,x,y:terrH(x,z),z,hp:side==='e'?10:12,r:.9,ry:rnd(0,TAU),cd:rnd(0,3),seen:false,seenT:rnd(0,1),tx:x,tz:z,st:'idle',fl:0,ph:rnd(0,TAU)}}
// trucks and armed pickups on the move: convoys, patrols, raiders and bounties
function spawnConvoy(fac,path,o){o=o||{};const out=[],grp='c'+(G.cid=(G.cid||0)+1);const n=o.n||3;
  for(let i=0;i<n;i++){const armed=o.armed!==undefined?i<o.armed:i===0;const p=path[0];const e={k:armed?'tech':'truck',fac,grp,x:p.x-i*14,y:terrH(p.x,p.z),z:p.z-i*14,hp:armed?180:140,r:2.4,ry:0,path,pi:1,spd:o.spd||8,cd:rnd(1,3),seen:false,seenT:0,fl:0,yaw:0,pitch:.1,rof:0,burst:0,lag:i*14};
    Object.assign(e,o.flags||{});G.ents.push(e);out.push(e)}return out}
function moveAlong(e,dt){const p=e.path[e.pi];if(!p){e.arrived=true;return}const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);
  if(d<8){e.pi++;if(e.pi>=e.path.length){e.arrived=true;e.spd=0}return}
  const s=Math.min(d,e.spd*dt);let nx=e.x+dx/d*s,nz=e.z+dz/d*s;if(terrH(nx,nz)<WATER-.5){nx=e.x+dz/d*s;nz=e.z-dx/d*s}
  e.vx=(nx-e.x)/dt;e.vz=(nz-e.z)/dt;e.x=nx;e.z=nz;e.y=terrH(e.x,e.z);e.ry=Math.atan2(-dx,-dz)}
// the base's own guns
function spawnBaseGuns(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='bg');const b=SITE.base;if(!b.guns||!CAR||!CAR.bld.guns)return;
  for(const p of b.guns)G.ents.push({k:'bg',x:p.x,y:terrH(p.x,p.z),z:p.z,hp:999,r:2,yaw:0,pitch:.2,cd:1,fac:'you'})}
// nearest living thing a shooter can aim at: the player, your crew on the ground, friendly soldiers
function pickVictim(e,range){const h=HL;let best=null,bd=range;
  if(h.alive&&state==='play'&&!(G.smokeT>0&&h.kind==='car')){const d=Math.hypot(h.x-e.x,h.y-e.y,h.z-e.z);if(d<bd){bd=d;best='p'}}
  for(const m of G.ents)if((m.k==='merc'||m.k==='sol'&&m.st==='hold')&&m.hp>0&&!m.down&&!grHid(m,e)){const d=Math.hypot(m.x-e.x,m.z-e.z);if(d<bd*.85){bd=d;best=m}}return best}
function updEnts(dt){const h=HL;for(const k in G.prov)if(G.prov[k]>0)G.prov[k]-=dt;G.smokeT=Math.max(0,(G.smokeT||0)-dt);
  for(const e of G.ents){e.fl=Math.max(0,(e.fl||0)-dt);
    if(e.hp<=0){if(e.burn>0){e.burn-=dt;if(Math.random()<dt*8)emit(e.x+rnd(-1,1),e.y+2,e.z+rnd(-1,1),rnd(-1,1),rnd(3,6),rnd(-1,1),rnd(3,5),1.5,6,.14,.13,.12,.6,2,-.6);
      if(Math.random()<dt*6)emit(e.x,e.y+1.2,e.z,0,2,0,.6,1,2,1,1,1,1,1,-1)}continue}
    if(e.k==='truck'||e.k==='tech'){if(e.path&&!e.arrived)moveAlong(e,dt)}
    if(e.k==='loot'){e.life-=dt;if(e.life<=0)e.gone=true;else lootNear(e);continue}
    if(e.k==='merc'){updMerc(e,dt);continue}
    if(e.k==='bg'){updBaseGun(e,dt);continue}
    if(e.k==='sol'){updSoldier(e,dt);continue}
    if(e.k==='rh'){updRivalHeli(e,dt);continue}
    if(e.k==='crate'||e.k==='drop')continue;
    const hostile=entHostile(e);if(!hostile){if(e.k==='inf'&&e.raid===undefined)e.seen=false;continue}
    const air=h.alive&&state==='play'&&(h.kind!=='car')&&(!h.onGround||h.agl>2),gnd=h.alive&&state==='play'&&h.kind==='car';
    const dx=h.x-e.x,dy=h.y-e.y-2,dz=h.z-e.z,d=Math.hypot(dx,dy,dz);
    e.seenT-=dt;if(e.seenT<=0){const was=e.seen;e.seenT=rnd(.4,.7);const rng=e.k==='sam'?1700:e.k==='aa'?(gnd?600:950):e.k==='tech'?650:e.sn?SN_RNG:430;
      e.seen=(air||gnd||h.onGround&&h.alive)&&d<rng&&!(G.smokeT>0&&gnd&&d>80)&&los(e.x,e.y+3,e.z,h.x,h.y+1,h.z);if(e.seen&&!was)e.cd=Math.max(e.cd,1.6)}
    if(e.k==='aa'||e.k==='tech'){const sp0=e.k==='tech'?600:700,t=d/sp0,ax=dx+h.vx*t,ay=dy+h.vy*t+GRAV*t*t*.5,az=dz+h.vz*t,wy=Math.atan2(ax,-az),wp=Math.atan2(ay,Math.hypot(ax,az));
      if(e.seen){e.yaw+=clamp(angd(wy,e.yaw),-1.3*dt,1.3*dt);e.pitch+=clamp(wp-e.pitch,-1*dt,1*dt)}
      e.cd-=dt*supK(e);if(e.seen&&e.cd<=0&&Math.abs(angd(wy,e.yaw))<.12){e.burst=e.k==='tech'?1.6:1.2;e.cd=rnd(3,5)}
      if(e.burst>0){e.burst-=dt;e.rof-=dt;while(e.rof<=0){e.rof+=.1;const sp=.01+d*.000022+(G.smokeT>0?.03:0)+supSpread(e)*.01,cp=Math.cos(e.pitch),dd=[Math.sin(e.yaw)*cp+rnd(-sp,sp),Math.sin(e.pitch)+rnd(-sp,sp),-Math.cos(e.yaw)*cp+rnd(-sp,sp)];
        const top=e.k==='tech'?2.2:2,mx=e.x+dd[0]*3.5,my=e.y+top+dd[1]*3.5,mz=e.z+dd[2]*3.5;G.eshots.push({x:mx,y:my,z:mz,vx:dd[0]*sp0,vy:dd[1]*sp0,vz:dd[2]*sp0,life:2.2,dmg:e.k==='tech'?2.2:3,c:[1,.45,.2]});
        emit(mx,my,mz,0,0,0,.05,1.6,.6,3,1.8,.8,0);SFX.aa&&SFX.aa(d)}}}
    else if(e.k==='sam'){const wy=Math.atan2(dx,-dz);e.yaw+=clamp(angd(wy,e.yaw),-.8*dt,.8*dt);e.cd-=dt;
      if(e.seen&&air&&h.agl>6){e.lock+=dt*(h.S.lock||1);G.lock=Math.max(G.lock,e.lock/2.6);if(e.lock>=2.6&&e.cd<=0&&e.ammo>0){e.ammo--;e.cd=rnd(9,13);e.lock=1.2;
          const sx=e.x,sy=e.y+3.2,sz=e.z,u=nrm([dx,dy+80,dz]);G.missiles.push({x:sx,y:sy,z:sz,vx:u[0]*60,vy:u[1]*60,vz:u[2]*60,t:0,tgt:'heli'});SFX.launch&&SFX.launch();rumble(.6,.4);
          for(let i=0;i<16;i++)emit(sx,sy,sz,rnd(-6,6),rnd(0,6),rnd(-6,6),rnd(1.5,3),1.5,6,.6,.58,.56,1,2,-.5);radio('pilot','pilot.missile')}}
      else e.lock=Math.max(0,e.lock-dt*1.5)}
    else if(e.k==='inf'){if(e.raid&&!e.seen&&!(e.sup>=SUP_PIN))raidMove(e,dt);e.cd-=dt*supK(e);const v=pickVictim(e,e.sn?SN_RNG:430);
      if(v&&(v!=='p'||e.seen)){const tx=v==='p'?h.x:v.x,ty=v==='p'?h.y:v.y+1,tz=v==='p'?h.z:v.z,ddx=tx-e.x,ddz=tz-e.z;e.ry=Math.atan2(-ddx,-ddz);if(e.cd<=0){e.cd=e.sn?rnd(5,8):rnd(2,4);e.burstN=e.sn?1:4;e.vic=v;if(e.sn)snShot(e,v);if(v!=='p')supUs(v)}}
      if(e.burstN>0&&(e.rofT=(e.rofT||0)-dt)<=0){e.rofT=.12;e.burstN--;const v=e.vic,sp=(e.sn?.008:.06)*(1+supSpread(e));let u;
        if(v==='p'){const dd=Math.max(1,d);u=nrm([dx+h.vx*dd/500,dy+h.vy*dd/500,dz+h.vz*dd/500])}else if(v&&v.hp>0)u=nrm([v.x-e.x,v.y+1-e.y-1.4,v.z-e.z]);else{e.burstN=0;continue}
        G.eshots.push({x:e.x,y:e.y+1.4,z:e.z,vx:(u[0]+rnd(-sp,sp))*500,vy:(u[1]+rnd(-sp,sp))*500,vz:(u[2]+rnd(-sp,sp))*500,life:e.sn?1.8:1,dmg:e.sn?SN_DMG:.9,c:e.sn?[1,1,.8]:[1,.9,.5],at:v==='p'?'p':'m',tgt:v==='p'?null:v})}}}
  // friendly soldiers wear down enemies near them
  for(const e of G.ents)if(e.k==='sol'&&e.st==='hold'&&e.hp>0){e.cd-=dt;if(e.cd<=0){e.cd=rnd(1.5,3);let best=null,bd=220;for(const f of G.ents)if((f.k==='inf'||f.k==='tech')&&f.hp>0&&f.fac!==e.fac&&(entHostile(f)||f.fac&&e.fac&&rel(f.fac,e.fac)<-.5)){const dd=Math.hypot(f.x-e.x,f.z-e.z);if(dd<bd){bd=dd;best=f}}
      if(best){e.ry=Math.atan2(-(best.x-e.x),-(best.z-e.z));const u=nrm([best.x-e.x,.2,best.z-e.z]);for(let i=0;i<3;i++)G.fshots.push({x:e.x,y:e.y+1.4,z:e.z,vx:(u[0]+rnd(-.02,.02))*500,vy:u[1]*500,vz:(u[2]+rnd(-.02,.02))*500,life:bd/500});
        if(Math.random()<.22)hitEnt(best,10,false)}}}
  for(const s of G.fshots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.life-=dt}G.fshots=G.fshots.filter(s=>s.life>0);
  G.ents=G.ents.filter(e=>!(e.gone||((e.k==='inf'||e.k==='sol')&&e.hp<=0&&(e.deadT=(e.deadT||0)+dt)>(e.surr?200:30))||(e.k==='rh'&&e.hp<=0&&(e.deadT=(e.deadT||0)+dt)>90)||((e.k==='truck'||e.k==='tech')&&(e.arrived&&!e.keep||e.hp<=0&&(e.deadT=(e.deadT||0)+dt)>90))))}
const angd=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
function updBaseGun(e,dt){e.cd-=dt;let best=null,bd=700;for(const f of G.ents)if(isTgt(f)&&entHostile(f)&&(f.raid||f.hunt||f.bh)){const d=Math.hypot(f.x-e.x,f.z-e.z);if(d<bd){bd=d;best=f}}
  if(!best)return;e.yaw=Math.atan2(best.x-e.x,-(best.z-e.z));e.pitch=.08;if(e.cd<=0){e.cd=.9-CAR.bld.guns*.2;const u=nrm([best.x-e.x,best.y+1-e.y-2,best.z-e.z]);
    for(let i=0;i<4;i++)G.fshots.push({x:e.x,y:e.y+2.2,z:e.z,vx:(u[0]+rnd(-.01,.01))*700,vy:u[1]*700,vz:(u[2]+rnd(-.01,.01))*700,life:bd/700});SFX.aa&&SFX.aa(Math.hypot(HL.x-e.x,HL.z-e.z));
    if(Math.random()<.55)hitEnt(best,12+CAR.bld.guns*8,false)}}
function raidMove(e,dt){const b=SITE.base,dx=b.x-e.x,dz=b.z-e.z,d=Math.hypot(dx,dz);if(d<70){e.atBase=1;return}const s=2.6*dt;e.x+=dx/d*s;e.z+=dz/d*s;e.y=terrH(e.x,e.z);e.ry=Math.atan2(-dx,-dz);e.run=true;e.ph=(e.ph||0)+dt*8}
// friendly soldiers and survivors: wait, run to the door, climb in, climb out and hold a perimeter
function doorPos(h,side){if(h.kind==='car')return[h.x+h.ax[0]*side*1.8+h.az[0]*1.5,h.z+h.ax[2]*side*1.8+h.az[2]*1.5];return[h.x+h.ax[0]*side*1.6*h.sc-h.az[0]*.4,h.z+h.ax[2]*side*1.6*h.sc-h.az[2]*.4]}
function updSoldier(e,dt){const h=HL;e.ph+=dt*8;
  if(e.st==='board'){const side=dot([e.x-h.x,0,e.z-h.z],h.ax)>0?1:-1,[tx,tz]=doorPos(h,side);
    if(!h.alive||!h.onGround||Math.hypot(h.vx,h.vz)>2){e.st='wait';return}
    const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<.8){e.gone=true;if(e.surv)h.surv++;else h.troops++;SFX.board&&SFX.board();return}
    const sp=Math.min(d,(e.surv?3:4.6)*dt);e.x+=dx/d*sp;e.z+=dz/d*sp;e.y=groundAt(e.x,e.z);e.ry=Math.atan2(-dx,-dz);e.run=true}
  else if(e.st==='out'){const dx=e.tx-e.x,dz=e.tz-e.z,d=Math.hypot(dx,dz);if(d<.6){e.st=e.surv?'idle':'hold';e.run=false;e.ry=Math.atan2(-(e.x-e.cx),-(e.z-e.cz))+Math.PI;return}
    const sp=Math.min(d,4.4*dt);e.x+=dx/d*sp;e.z+=dz/d*sp;e.y=groundAt(e.x,e.z);e.ry=Math.atan2(-dx,-dz);e.run=true}
  else e.run=false}
// ---------------------------------------------------------------- your crew on the ground
function deploySquad(){const h=HL;if(!h.alive)return;
  const out=G.ents.filter(e=>e.k==='merc');
  if(out.length){if(!landedOK(h)){G.prompt={k:'ui.land_first',age:0};return}const near=out.filter(e=>Math.hypot(e.x-h.x,e.z-h.z)<90);
    if(!near.length){G.prompt={k:'ui.squad_far',age:0};return}if(paxN(h)+near.length>h.S.seats){G.prompt={k:'ui.no_seats',age:0};return}
    for(const e of near)e.st='board';radio('m:'+mercName(near[0].m),'crew.mount_up');return}
  if(!h.mercs.length){G.prompt={k:CAR.crew.some(m=>m.assign==='squad')?'ui.squad_at_base':'ui.no_squad',age:0};return}
  if(!landedOK(h)){G.prompt={k:'ui.land_first',age:0};return}
  const n=h.mercs.length;h.mercs.forEach((m,i)=>{const side=i%2?1:-1,[x,z]=doorPos(h,side),a=Math.atan2(z-h.z,x-h.x)+rnd(-.6,.6),d=rnd(16,30);
    G.ents.push({k:'merc',m,x,y:groundAt(x,z),z,hp:m.hp,r:.9,ry:0,st:'out',tx:h.x+Math.cos(a)*d,tz:h.z+Math.sin(a)*d,cx:h.x,cz:h.z,cd:rnd(.5,2),ph:rnd(0,TAU),fl:0,away:0})});
  h.mercs=[];SFX.board&&SFX.board();radio('m:'+mercName(G.ents[G.ents.length-1].m),'crew.deploy',{count:n})}
function mercHit(e,n){if(e.down||e.hp<=0)return;const m=e.m;n*=m.trait==='tough'?.7:1;n*=1-.1*Math.min(3,bldLv('armory'));e.hp-=n;m.hp=Math.max(0,e.hp);e.fl=.12;
  if(e.hp<=0){e.hp=0;e.down=1;e.downT=0;m.st='hurt';radio('m:'+mercName(m),'crew.down',{name:mercName(m)});m.hist.push({d:CAR.day,k:'hist.wounded'});moodAll(-4);lifeWound(m)}}
function updMerc(e,dt){const h=HL,m=e.m;e.ph+=dt*8;
  if(e.down){e.downT+=dt;const medic=G.ents.find(o=>o.k==='merc'&&!o.down&&o.m.role==='medic'&&Math.hypot(o.x-e.x,o.z-e.z)<40);
    if(medic){e.hp+=dt*3;if(e.hp>25){e.down=0;m.st='ok';radio('m:'+mercName(medic.m),'crew.patched',{name:mercName(m)});bond([m,medic.m],8);medic.m.hist.push({d:CAR.day,k:'hist.saved',v:{name:mercName(m)}})}}
    else if(e.downT>150&&!e.st.startsWith('board')){mercDies(m,'hist.died_field');e.gone=true}
    if(e.st!=='board')return}
  if(e.st==='board'){const side=dot([e.x-h.x,0,e.z-h.z],h.ax)>0?1:-1,[tx,tz]=doorPos(h,side);
    if(!h.alive||!h.onGround||Math.hypot(h.vx,h.vz)>2){e.st='hold';return}const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);
    if(d<.9){e.gone=true;m.hp=e.hp;h.mercs.push(m);SFX.board&&SFX.board();return}const sp=Math.min(d,(e.down?1.6:4.6)*dt);e.x+=dx/d*sp;e.z+=dz/d*sp;e.y=groundAt(e.x,e.z);e.ry=Math.atan2(-dx,-dz);e.run=true;return}
  if(e.st==='out'){const dx=e.tx-e.x,dz=e.tz-e.z,d=Math.hypot(dx,dz);if(d<.6){e.st='hold';e.run=false;return}const sp=Math.min(d,4.6*dt);e.x+=dx/d*sp;e.z+=dz/d*sp;e.y=groundAt(e.x,e.z);e.ry=Math.atan2(-dx,-dz);e.run=true;return}
  e.run=false;
  // left behind: after a while they make their own way home, unhappy about it
  if(Math.hypot(h.x-e.x,h.z-e.z)>3000){e.away+=dt;if(e.away>90){e.gone=true;m.mood=clamp(m.mood-15,0,100);m.hist.push({d:CAR.day,k:'hist.walked'});radio('ops','ops.walked_home',{name:mercName(m)})}}else e.away=0;
  // fight: role decides how
  e.cd-=dt*supK(e);if(e.cd>0)return;const lv=m.lvl,acc=((m.trait==='sharp'?.5:.35)*(.6+m.mood/250)+lv*.02+(m.role==='marksman'?MK_ACC:0))*lifeAcc(m);
  if(m.role==='medic'){const hurtOne=G.ents.find(o=>o.k==='merc'&&o!==e&&!o.down&&o.hp<o.m.hp+1&&o.hp<70&&Math.hypot(o.x-e.x,o.z-e.z)<30);if(hurtOne){hurtOne.hp=Math.min(100,hurtOne.hp+8);e.cd=2;return}}
  let best=null,bd=m.role==='gunner'?320:m.role==='marksman'?MK_RNG:260;for(const f of G.ents)if(isTgt(f)&&entHostile(f)&&f.k!=='sam'&&f.k!=='aa'||isTgt(f)&&entHostile(f)&&m.role==='engineer'){if(grHid(f,e))continue;const dd=Math.hypot(f.x-e.x,f.z-e.z)*(m.role==='marksman'&&f.sn?.5:1)*tgtK(m,f);if(dd<bd){bd=dd;best=f}}
  if(!best){e.cd=1;return}e.ry=Math.atan2(-(best.x-e.x),-(best.z-e.z));const u=nrm([best.x-e.x,best.y+1-e.y-1.4,best.z-e.z]),n=m.role==='gunner'?6:m.role==='marksman'?1:3;
  for(let i=0;i<n;i++)G.fshots.push({x:e.x,y:e.y+1.4,z:e.z,vx:(u[0]+rnd(-.02,.02))*500,vy:u[1]*500,vz:(u[2]+rnd(-.02,.02))*500,life:bd/500});SFX.gun&&Math.random()<.3&&SFX.gun();supSquad(best,m);
  e.cd=m.role==='gunner'?rnd(1.2,2):m.role==='marksman'?rnd(3,4.5):rnd(1.6,2.6);
  if(Math.random()<acc){const dmg=(m.role==='marksman'?MK_DMG:m.role==='gunner'?16:m.role==='engineer'&&(best.k==='aa'||best.k==='sam'||best.k==='tech')?45:10)*(1+lv*.08)*(1+pstat('squad'));hitEnt(best,dmg,true);
    if(best.hp<=0){m.kills++;mercXP(m,best.k==='inf'?12:40);if(m.kills%10===0)m.hist.push({d:CAR.day,k:'hist.kills',v:{count:m.kills}})}}}
function mercDies(m,why){m.st='dead';m.hp=0;m.hist.push({d:CAR.day,k:why});lifeGrief(m);CAR.dead=CAR.dead||[];CAR.dead.push({n1:m.n1,n2:m.n2,role:m.role,lvl:m.lvl,d:CAR.day,kills:m.kills,jobs:m.jobs});
  CAR.crew=CAR.crew.filter(x=>x!==m);radio('ops','ops.merc_died',{name:mercName(m)});logE('log.died',{name:mercName(m)});
  for(const o of CAR.crew){const r=o.rel[m.id]||0;o.mood=clamp(o.mood-(r>40?30:r<-40?-5:10),0,100);if(r>40)o.hist.push({d:CAR.day,k:'hist.lost_friend',v:{name:mercName(m)}});delete o.rel[m.id]}saveCareer()}
// when your vehicle goes down, everyone aboard is hurt, and some may not make it
function crewCrash(h){for(const m of h.mercs){const n=rnd(30,90);m.hp-=n;m.hist.push({d:CAR.day,k:'hist.crash'});if(m.hp<=0){if(Math.random()<.45)mercDies(m,'hist.died_crash');else{m.hp=5;m.st='hurt'}}else m.st='hurt'}h.mercs=[]}
// loot on the ground
function dropLoot(x,z,o){const it=rollItem(Math.max(1,CAR.pilot.lvl+(Math.random()*3|0)-1),o||{});G.ents.push({k:'loot',it,x,y:groundAt(x,z),z,life:300,hp:1,ph:rnd(0,TAU)})}
function lootNear(e){const h=HL;if(!h.alive)return;const d=Math.hypot(h.x-e.x,h.z-e.z),ok=h.kind==='heli'?d<16&&h.agl<22:h.kind==='car'?d<8:h.onGround&&d<14;if(!ok)return;
  e.gone=true;if(gainItem(e.it)){toast(t('ui.picked_up',{item:itemName(e.it)}),'r'+e.it.r);SFX.ok&&SFX.ok();if(e.it.r>=3)rumble(.4,.25)}}
