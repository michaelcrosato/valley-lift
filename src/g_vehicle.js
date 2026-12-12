// ---------------------------------------------------------------- ground vehicles and fixed-wing aircraft
const fwdOf=yaw=>[Math.sin(yaw),0,-Math.cos(yaw)];
function basisFrom(h,f,n){h.ay=n.slice();const b=nrm([-f[0],-f[1],-f[2]]);const d=dot(b,n);h.az=nrm([b[0]-n[0]*d,b[1]-n[1]*d,b[2]-n[2]*d]);h.ax=cross(h.ay,h.az)}
function terrN(x,z){const e=2.2,a=terrH(x+e,z)-terrH(x-e,z),b=terrH(x,z+e)-terrH(x,z-e);return nrm([-a/(2*e),1,-b/(2*e)])}
// cars, trucks, carriers and tanks: they follow the ground and steer like a car
function newCar(x,z,yaw,g){const h=vehBase({x,y:terrH(x,z),z,yaw,spd:0,steer:0,tyaw:yaw,tpitch:.05,ax:[1,0,0],ay:[0,1,0],az:[0,0,1]},g);h.rpm=1;basisFrom(h,fwdOf(yaw),terrN(x,z));h.onGround=true;return h}
function carStep(h,dt,inp){const d=VEH[h.v],S=h.S,vmax=d.vmax*S.speed*(1+(S.power-1)*.5),eng=h.eng&&h.fuel>0;
  const thr=eng?inp.thr:0,f=fwdOf(h.yaw);
  if(thr>0){if(h.spd<0)h.spd=Math.min(0,h.spd+16*thr*dt);else h.spd+=d.accel*S.power*thr*dt*(1-clamp(h.spd/vmax,0,1)*.85)}
  else if(thr<0){if(h.spd>0)h.spd=Math.max(0,h.spd+16*thr*dt);else h.spd=Math.max(-6,h.spd+d.accel*.6*thr*dt)}
  else h.spd*=Math.exp(-dt*.5);
  h.spd=clamp(h.spd,-6,vmax);
  const n=terrN(h.x,h.z),slope=f[0]*n[0]+f[2]*n[2];h.spd+=slope*GRAV*.7*dt;
  const st=inp.st;h.steer+=(st-h.steer)*Math.min(1,dt*5);h.yaw+=h.steer*d.turn*clamp(h.spd/5,-1,1)*(1-clamp(Math.abs(h.spd)/vmax,0,1)*.35)*dt;
  const nx=h.x+f[0]*h.spd*dt,nz=h.z+f[2]*h.spd*dt,th=terrH(nx,nz),nn=terrN(nx,nz);
  if(th<WATER-.8||nn[1]<.68){if(Math.abs(h.spd)>2&&!G.prompt)G.prompt={k:th<WATER-.8?'ui.too_deep':'ui.too_steep',age:0};h.spd*=-.15}
  else{h.x=nx;h.z=nz}
  for(const b of SOLIDS)if(h.x>b[0]-2&&h.x<b[3]+2&&h.z>b[2]-2&&h.z<b[5]+2&&b[4]>terrH(h.x,h.z)+.5){const cx=(b[0]+b[3])/2,cz=(b[2]+b[5])/2,dx=h.x-cx,dz=h.z-cz,l=Math.hypot(dx,dz)||1;
    if(Math.abs(h.spd)>9)hurt(h,Math.abs(h.spd)*1.2,'hard');h.x+=dx/l*.6;h.z+=dz/l*.6;h.spd*=.3}
  h.y=Math.max(terrH(h.x,h.z),groundAt(h.x,h.z)>terrH(h.x,h.z)+.3?terrH(h.x,h.z):terrH(h.x,h.z));
  const k=Math.min(1,dt*8),cn=terrN(h.x,h.z),ny=nrm([lerp(h.ay[0],cn[0],k),lerp(h.ay[1],cn[1],k),lerp(h.ay[2],cn[2],k)]);basisFrom(h,fwdOf(h.yaw),ny);
  const ff=fwdOf(h.yaw);h.vx=ff[0]*h.spd;h.vz=ff[2]*h.spd;h.vy=0;h.onGround=true;h.agl=0;
  if(Math.abs(h.spd)<.8)h.landT+=dt;else h.landT=0;
  h.fuel=Math.max(0,h.fuel-(.2+.8*Math.abs(thr))*dt/1500*S.fuel*(eng?1:0));
  if(S.regen&&h.hull<S.hull)h.hull=Math.min(S.hull,h.hull+S.regen*dt);
  // turret follows the aim point
  if(inp.aimYaw!==undefined){const ry=angd(inp.aimYaw,h.tyaw),rate=(h.v==='ironside'?.9:2.4)*dt;h.tyaw+=clamp(ry,-rate,rate);h.tpitch+=clamp(inp.aimPitch-h.tpitch,-rate,rate);h.tpitch=clamp(h.tpitch,-.15,.7)}
  h.col=Math.abs(thr);h.rpm=eng?.55+Math.abs(h.spd)/vmax*.5:0;
  if(terrH(h.x,h.z)<WATER-1.6)crash(h,'why.drown')}
// planes: arcade flight with stalls, take off and land on flat ground or the strip
function newPlane(x,z,yaw,g){const h=vehBase({x,y:0,z,yaw,spd:0,thr:0,sink:0,ax:[1,0,0],ay:[0,1,0],az:[0,0,1]},g);h.rpm=0;basisFrom(h,fwdOf(yaw),[0,1,0]);h.y=groundAt(x,z)+1.6;h.onGround=true;return h}
function planeStep(h,dt,inp){const d=VEH[h.v],S=h.S,eng=h.eng&&h.fuel>0&&h.engHP>0,vmax=d.vmax*S.speed,vmin=d.vmin;
  h.thr=clamp(h.thr+inp.thr*dt*.6,0,1);if(!eng)h.thr=Math.max(0,h.thr-dt);h.rpm+=((eng?.3+h.thr*.8:0)-h.rpm)*Math.min(1,dt*2);h.col=h.thr;
  const f=[-h.az[0],-h.az[1],-h.az[2]],A=vmax*.32*S.power;
  h.spd+=(h.rpm*A*(eng?1:0)-A*Math.pow(h.spd/vmax,2)-GRAV*f[1]*.9)*dt;if(h.onGround&&inp.thr<0&&h.thr<=0)h.spd=Math.max(0,h.spd-9*dt);h.spd=Math.max(0,h.spd);
  const pitch=Math.asin(clamp(f[1],-1,1)),bank=-Math.asin(clamp(h.ax[1],-1,1)),lift=clamp(Math.pow(h.spd/vmin,2),0,1.25);
  let tx=-inp.cy*1.2,tz=-inp.cx*2.1,ty=-inp.pd*.5;const ctl=clamp(h.spd/vmin,.25,1.2);
  if(SET.assist&&!h.onGround){if(Math.abs(inp.cx)<.1)tz+=bank*1.5;if(Math.abs(inp.cy)<.1&&Math.abs(bank)<.5)tx+=-pitch*.6}
  if(!h.onGround){ty+=-Math.sin(bank)*.55*ctl;if(lift<.55)tx+=-.9*(.55-lift)}
  const k=Math.min(1,dt*3);
  if(h.onGround){const rot=h.spd>vmin*.82?1:0;h.w[0]+=((rot&&tx>0?tx:Math.min(0,tx)*0)-h.w[0])*k;h.w[2]+=(0-h.w[2])*k;h.w[1]+=(ty*2*clamp(h.spd/8,0,1)-h.w[1])*k}
  else{h.w[0]+=(tx*ctl-h.w[0])*k;h.w[1]+=(ty-h.w[1])*k;h.w[2]+=(tz*ctl-h.w[2])*k}
  const O=[h.ax[0]*h.w[0]+h.ay[0]*h.w[1]+h.az[0]*h.w[2],h.ax[1]*h.w[0]+h.ay[1]*h.w[1]+h.az[1]*h.w[2],h.ax[2]*h.w[0]+h.ay[2]*h.w[1]+h.az[2]*h.w[2]];
  for(const b of[h.ay,h.az]){const c=cross(O,b);b[0]+=c[0]*dt;b[1]+=c[1]*dt;b[2]+=c[2]*dt}orthoN(h);
  if(h.onGround)h.sink=0;else{h.sink+=GRAV*(1-lift*Math.max(.2,Math.cos(bank)))*dt;h.sink*=Math.exp(-dt*(lift>=.98?2.5:.3));h.sink=Math.max(-3,h.sink)}
  const ff=[-h.az[0],-h.az[1],-h.az[2]];h.vx=ff[0]*h.spd;h.vy=ff[1]*h.spd-h.sink;h.vz=ff[2]*h.spd;
  h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;
  h.fuel=Math.max(0,h.fuel-(.2+.8*h.thr)*dt/d.fuel*S.fuel*(eng?1:0));
  if(S.regen&&h.hull<S.hull)h.hull=Math.min(S.hull,h.hull+S.regen*dt);
  // ground contact
  const t0=terrH(h.x,h.z),g=groundAt(h.x,h.z),gear=1.6,agl=h.y-gear-g;h.agl=agl;
  if(t0<WATER&&agl<.2&&g<=WATER+.01)return crash(h,'why.water');
  if(agl<=0){const n=terrN(h.x,h.z),impact=-h.vy;
    if(!h.onGround){const rough=n[1]<.96||(h.v==='talon'&&stripD(h.x,h.z,SITE.base)>34);
      if(impact>6.5||Math.abs(bank)>.45||pitch<-.15)return crash(h,'why.plane_land');
      if(rough&&h.spd>vmin*.6)return crash(h,'why.rough');SFX.thump&&SFX.thump(Math.min(1,impact/4));h.landT=0}
    if(n[1]<.9&&h.spd>4)return crash(h,'why.rough');
    h.y-=agl;h.onGround=true;h.landT+=dt;h.spd*=Math.exp(-dt*(h.thr<.05?.9:.05));
    const yaw=Math.atan2(-h.az[0],h.az[2]),fl=fwdOf(yaw);const pf=[ff[0],ff[1],ff[2]];
    if(pf[1]<0||h.spd<vmin*.8){basisFrom(h,[fl[0],Math.max(0,pf[1])*(h.spd>vmin*.8?1:0),fl[2]],[0,1,0]);if(h.spd<vmin*.8){const fz=nrm([fl[0],0,fl[2]]);basisFrom(h,fz,[0,1,0])}}
    for(const b of SOLIDS)if(h.x>b[0]-1&&h.x<b[3]+1&&h.z>b[2]-1&&h.z<b[5]+1&&h.y<b[4]){if(h.spd>6)return crash(h,'why.building');h.spd=0}}
  else if(agl>.3){h.onGround=false;h.landT=0}
  if(!h.onGround){const sp=h.spd;for(const b of SOLIDS)if(h.x>b[0]-2&&h.x<b[3]+2&&h.z>b[2]-2&&h.z<b[5]+2&&h.y>b[1]-1&&h.y<b[4]+1)return crash(h,'why.building');
    let hit=false;treesNear(h.x,h.z,7,(tx,ty,tz,s,ys)=>{if(!hit&&h.y<ty+10*s*ys&&Math.hypot(tx-h.x,tz-h.z)<4+s)hit=true});if(hit&&sp>5)return crash(h,'why.trees')}}
// where each kind of vehicle starts at the base
function spawnPoint(v){const b=SITE.base,k=VEH[v].kind;
  if(k==='heli'){const p=b.pads.find(p=>!G.wrecks.some(w=>Math.hypot(w.x-p.x,w.z-p.z)<14))||b.pads[0];return{x:p.x,z:p.z,pad:p}}
  if(k==='car'){const[x,z]=local(b,BASE_LOTS.motor[0]-12,BASE_LOTS.motor[1]-16);return{x,z,yaw:-b.a}}
  const A=b.strip.a,B=b.strip.b;return{x:A[0],z:A[1],yaw:Math.atan2(B[0]-A[0],-(B[1]-A[1]))}}
function spawnVehicle(g){const p=spawnPoint(g.v),k=VEH[g.v].kind;let h;
  if(k==='heli'){h=newHeli(p.pad,SITE.base.a+Math.PI,g)}else if(k==='car')h=newCar(p.x,p.z,p.yaw,g);else h=newPlane(p.x,p.z,p.yaw,g);
  if(h.hull<=0)h.hull=1;return h}
// write the live vehicle back into the garage
function syncVeh(){const h=HL;if(!h||!h.g||!CAR)return;const g=h.g;g.hull=h.alive?Math.max(0,h.hull):0;g.fuel=h.fuel;g.ammo.gun=h.gun;g.ammo.pod=h.rkt;g.ammo.fl=h.flr}
function stepVehicle(h,dt,inp){if(h.kind==='heli')heliStep(h,dt,inp);else if(h.kind==='car')carStep(h,dt,inp);else planeStep(h,dt,inp)}
const vehHeading=h=>h.kind==='car'?h.yaw:heading(h);
