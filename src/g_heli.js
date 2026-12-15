// ---------------------------------------------------------------- helicopter flight model
const GRAV=9.81,SKID=1.6,ROTR=7.5,HUB=2.05,CRATE_SEATS=4;
let G=null,HL=null,state='title',SET={assist:true,invert:false,cam:0,muted:false,sens:1,glyphs:'ps',layout:'std',haptics:true,autoFire:true,autoFlare:true,autoYaw:true,vol:.8,lang:''};
try{Object.assign(SET,JSON.parse(localStorage.getItem('valley-lift:settings')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem('valley-lift:settings',JSON.stringify(SET))}catch(e){}};
// common vehicle state taken from a garage entry
function vehBase(h,g){const S=vstats(g),d=VEH[g.v];Object.assign(h,{g,S,kind:d.kind,v:g.v,sc:g.v==='ox'?1.32:g.v==='shrike'?.92:g.v==='wren'?.74:g.v==='stork'?1.12:g.v==='kestrel'?.96:1,fuel:g.fuel,hull:Math.min(g.hull,S.hull),gun:g.ammo.gun,rkt:g.ammo.pod,flr:g.ammo.fl,
  troops:0,crates:0,surv:0,mercs:[],pax:[],alive:true,why:'',gunT:0,rktT:0,pod:0,flrT:0,landT:9,onGround:true,fire:0,col:0,rpm:1,eng:true,engHP:100,tailHP:100,agl:0,thrust:0,w:[0,0,0],
  vx:0,vy:0,vz:0,rot:0,trot:0,vrs:0,ge:1});return h}
const SEATS=()=>HL?HL.S.seats:8,MAXCR=()=>HL?HL.S.crates:2;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function newHeli(pad,ry,g){const h=vehBase({x:pad.x,y:0,z:pad.z,ax:[Math.cos(ry),0,-Math.sin(ry)],ay:[0,1,0],az:[Math.sin(ry),0,Math.cos(ry)],tailHit:false},g);h.rpm=.25;
  h.y=groundAt(h.x,h.z)+SKID*h.sc;return h}
const paxN=h=>h.troops+h.surv+h.mercs.length+(h.fares?h.fares.reduce((a,f)=>a+f.n,0):0)+(h.sosN||0)+(h.bty?h.bty.length:0);
const mass=h=>VEH[h.v].mass*(h.v==='ox'?1:1)+paxN(h)*95+h.crates*450+h.fuel*600+h.rkt*9+h.gun*.3+(h===HL&&CAR?holdKg():0);
const heading=h=>Math.atan2(-h.az[0],h.az[2]);// 0 = north (-z), clockwise
function orthoN(h){let y=nrm(h.ay),z=h.az;const d=dot(z,y);z=nrm([z[0]-y[0]*d,z[1]-y[1]*d,z[2]-y[2]*d]);h.ay=y;h.az=z;h.ax=cross(y,z)}
// one physics step; inp holds collective rate, cyclic and pedals in -1..1
function heliStep(h,dt,inp){
  h.col=clamp(h.col+inp.col*dt*.62,0,1);
  const engOK=h.eng&&h.fuel>0&&h.engHP>0;
  const v=[h.vx,h.vy,h.vz],vb=[dot(v,h.ax),dot(v,h.ay),dot(v,h.az)],vh=Math.hypot(h.vx,h.vz);
  // rotor speed: the governor holds 100 percent; without the engine the rotor needs airflow from below (autorotation)
  if(engOK)h.rpm+=clamp(1-h.rpm,-.3,.22)*dt*(h.rpm<.9?.9:2.5);
  else{h.rpm+=(-.07-h.col*.32+clamp(-vb[1]*.016,0,.6))*dt;h.rpm=Math.min(h.rpm,1.06)}
  h.rpm=clamp(h.rpm,0,1.08);
  const g=groundAt(h.x,h.z),rh=h.y+HUB*h.sc-g;
  const etl=1+.14*sstep((vh-5)/12);
  const ge=1+.24*Math.pow(clamp(1-rh/16,0,1),2);h.ge=ge;
  const inflow=clamp(1-vb[1]*.013,.78,1.12);
  const vrs=sstep((-vb[1]-5)/5)*(1-sstep((vh-6)/8));h.vrs=vrs;
  const dens=1-clamp((h.y-1300)/2600,0,.6);
  const pmax=engOK?(h.engHP<40?.62+h.engHP*.006:1):1;
  const ce=Math.min(h.col,pmax);
  const m=mass(h),TMAX=VEH[h.v].mass*GRAV*VEH[h.v].tmax*h.S.power,T=ce*h.rpm*h.rpm*TMAX*etl*ge*inflow*(1-.42*vrs)*dens;h.thrust=T/(m*GRAV);
  // forces: rotor thrust along the mast, gravity, drag in body axes, a small drift from the tail rotor in the hover
  const db=[-(.006*Math.abs(vb[0])+.03)*vb[0],-(.012*Math.abs(vb[1])+.03)*vb[1],-(.0011*Math.abs(vb[2])+.022)*vb[2]];
  const tl=.1*h.thrust*(1-sstep(vh/12))*(h.tailHP>0?1:0);
  for(let i=0;i<3;i++){const a=h.ay[i]*T/m+h.ax[i]*(db[0]+tl)+h.ay[i]*db[1]+h.az[i]*db[2]-(i===1?GRAV:0);
    if(i===0)h.vx+=a*dt;else if(i===1)h.vy+=a*dt;else h.vz+=a*dt}
  if(G&&G.wind&&!h.onGround){h.vx+=G.wind[0]*dt;h.vz+=G.wind[1]*dt}
  // attitude: rate command from the cyclic and pedals, with an optional levelling assist
  const pitch=Math.asin(clamp(-h.az[1],-1,1)),bank=-Math.asin(clamp(h.ax[1],-1,1));
  const ctl=clamp(h.rpm*1.15-.1,0,1);
  const ag=VEH[h.v].agil||1;let tx=-inp.cy*1.15*ag,tz=-inp.cx*1.75*ag,ty=-inp.pd*1.3*ag;
  if(SET.assist||h.S.stab){tx+=-pitch*1.7*(1-Math.min(1,Math.abs(inp.cy)*1.5));tz+=bank*1.9*(1-Math.min(1,Math.abs(inp.cx)*1.5));
    if(Math.abs(inp.pd)<.05&&!h.onGround)ty+=-h.w[1]*.5}
  const pw=engOK?ce:0;
  if(h.tailHP>0)ty+=-(pw-.48)*.6*h.rpm;else ty=-h.rpm*(.6+pw*2.2);
  const fwd=-vb[2];if(fwd>3){const beta=Math.atan2(vb[0],fwd);ty+=-beta*1.7*sstep((fwd-6)/22);}
  const k=Math.min(1,dt*3.6);
  if(h.onGround){h.w[0]+=(0-h.w[0])*k;h.w[2]+=(0-h.w[2])*k;h.w[1]+=(ty*ctl*.5-h.w[1])*k}
  else{h.w[0]+=(tx*ctl-h.w[0])*k;h.w[1]+=(ty*Math.max(ctl,h.tailHP>0?0:1)-h.w[1])*k;h.w[2]+=(tz*ctl-h.w[2])*k}
  const O=[h.ax[0]*h.w[0]+h.ay[0]*h.w[1]+h.az[0]*h.w[2],h.ax[1]*h.w[0]+h.ay[1]*h.w[1]+h.az[1]*h.w[2],h.ax[2]*h.w[0]+h.ay[2]*h.w[1]+h.az[2]*h.w[2]];
  for(const b of[h.ay,h.az]){const c=cross(O,b);b[0]+=c[0]*dt;b[1]+=c[1]*dt;b[2]+=c[2]*dt}
  orthoN(h);
  h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;
  // fuel: about fourteen minutes at a hover
  h.fuel=Math.max(0,h.fuel-(.25+.75*ce)*dt/VEH[h.v].fuel*h.S.fuel*(engOK?1:0));
  if(h.S.regen&&h.hull<h.S.hull)h.hull=Math.min(h.S.hull,h.hull+h.S.regen*dt);
  contacts(h,dt)}
// ground, water, buildings, trees and the rotor disc
function contacts(h,dt){
  const t0=terrH(h.x,h.z),g=groundAt(h.x,h.z),roof=g>Math.max(t0,WATER)+.3;
  const bottom=h.y-SKID*h.sc*h.ay[1];h.agl=bottom-g;
  const flt=t0<WATER&&!roof&&typeof floatOK==='function'&&floatOK(h);if(t0<WATER&&!roof&&!flt&&bottom<WATER+.15)return crash(h,'why.water');
  if(h.agl<=0){
    let n=[0,1,0];if(!roof&&!flt){const e=2.5,a=terrH(h.x+e,h.z)-terrH(h.x-e,h.z),b=terrH(h.x,h.z+e)-terrH(h.x,h.z-e);n=nrm([-a/(2*e),1,-b/(2*e)])}
    const impact=-h.vy,hs=Math.hypot(h.vx,h.vz),tilt=Math.acos(clamp(dot(h.ay,n),-1,1)),slope=Math.acos(clamp(n[1],-1,1));
    if(!h.onGround){
      if(impact>9.5)return crash(h,'why.hard');
      if(tilt>.62||hs>17)return crash(h,tilt>.62?'why.roll':'why.fast');
      if(impact>4.2)hurt(h,(impact-4.2)*13,'hard');
      if(impact>.6&&SFX.thump)SFX.thump(Math.min(1,impact/5));h.landT=0}
    if(slope>.5)return crash(h,'why.slope');
    h.y-=h.agl;h.vy=Math.max(h.vy,0);
    const f=Math.exp(-dt*(h.col<.3?6:1.6));h.vx*=f;h.vz*=f;
    if(slope>.3){h.vx+=n[0]*GRAV*.6*dt;h.vz+=n[2]*GRAV*.6*dt}
    const kk=Math.min(1,dt*10);h.ay=[lerp(h.ay[0],n[0],kk),lerp(h.ay[1],n[1],kk),lerp(h.ay[2],n[2],kk)];orthoN(h);
    h.onGround=true;h.landT+=dt}
  else if(h.agl>.12){h.onGround=false;h.landT=0}
  const sp=Math.hypot(h.vx,h.vy,h.vz);
  // tail: a hard touch knocks out the tail rotor
  const T9=9.7*h.sc,tp=[h.x+h.az[0]*T9+h.ay[0]*.4,h.y+h.az[1]*T9+h.ay[1]*.4,h.z+h.az[2]*T9+h.ay[2]*.4];
  if(groundAt(tp[0],tp[2])>tp[1]){if(sp>9)return crash(h,'why.tail');if(!h.tailHit){h.tailHit=true;hurt(h,15,'tail');if(sp>2.5){h.tailHP=0;radio('pilot','pilot.tail_strike')}}}
  else h.tailHit=false;
  // rotor disc against terrain and buildings
  const HB=HUB*h.sc,RR=7.3*h.sc,hub=[h.x+h.ay[0]*HB,h.y+h.ay[1]*HB,h.z+h.ay[2]*HB];
  if(h.rpm>.12){for(let i=0;i<10;i++){const a=i/10*TAU,c=Math.cos(a)*RR,s=Math.sin(a)*RR,x=hub[0]+h.ax[0]*c+h.az[0]*s,y=hub[1]+h.ax[1]*c+h.az[1]*s,z=hub[2]+h.ax[2]*c+h.az[2]*s;
      if(terrH(x,z)>y)return crash(h,'why.rotor_ground');
      for(const b of SOLIDS)if(x>b[0]&&x<b[3]&&z>b[2]&&z<b[5]&&y>b[1]&&y<b[4])return crash(h,'why.rotor_bld')}
    let hit=false;treesNear(hub[0],hub[2],11,(tx,ty,tz,s,ys)=>{if(hit)return;const ht=10.4*s*ys,top=ty+ht;if(hub[1]>top+.2||hub[1]<ty)return;
      const rr=1.7*s*clamp((top-hub[1])/ht,0,1)+.25,d=Math.hypot(tx-hub[0],tz-hub[2]);if(d<RR+rr*.85)hit=true});
    if(hit)return crash(h,'why.rotor_trees')}
  // fuselage against buildings
  for(const b of SOLIDS)if(h.x>b[0]-1.4&&h.x<b[3]+1.4&&h.z>b[2]-1.4&&h.z<b[5]+1.4&&h.y>b[1]-1&&h.y<b[4]+SKID-.3){
    if(sp>5)return crash(h,'why.building');const cx=(b[0]+b[3])/2,cz=(b[2]+b[5])/2,dx=h.x-cx,dz=h.z-cz,l=Math.hypot(dx,dz)||1;h.x+=dx/l*.3;h.z+=dz/l*.3;h.vx=h.vy=h.vz=0}}
function hurt(h,n,src){if(!h.alive||n<=0)return;if(src!=='hard'&&src!=='tail')n*=1-h.S.dr;if(h.S.fx.skin&&h.hull>h.S.hull*.5)n*=.6;h.hull-=n;rumble(.25+Math.min(.75,n*.03),.15+Math.min(.3,n*.01));G.hurt=Math.min(1,G.hurt+n*.05);G.shake=Math.min(1.2,G.shake+n*.03);
  if(src!=='hard'&&src!=='tail'){if(Math.random()<n*.011*(1-(h.S.sys||0))){h.engHP=Math.max(0,h.engHP-n*1.8);if(h.engHP<=0&&h.eng){h.eng=false;radio('pilot',h.kind==='heli'?'pilot.engine_out':'pilot.engine_out_other');SFX.alarm&&SFX.alarm()}}
    if(h.kind==='heli'&&Math.random()<n*.01*(1-(h.S.sys||0))&&h.tailHP>0){h.tailHP=Math.max(0,h.tailHP-n*3);if(h.tailHP<=0)radio('pilot','pilot.tail_gone')}}
  if(h.hull<=0)crash(h,src==='missile'?'why.missile':src==='gun'?'why.gun':'why.damage')}
function crash(h,why){if(!h.alive)return;h.alive=false;h.why=why;h.hull=0;boom(h.x,h.y,h.z,3.2,[1,.5,.2]);SFX.boom&&SFX.boom(1.4);rumble(1,1);
  const gy=groundAt(h.x,h.z);G.wrecks.push({x:h.x,y:Math.max(gy,WATER),z:h.z,ry:-heading(h),t:0,water:terrH(h.x,h.z)<WATER&&gy<=WATER+.01});
  G.crashT=0;missionCrash();crewCrash(h);salvAdd(h,'own');if(h===HL)pilotHurt();if(h===HL&&holdN()){logE('log.hold_lost',{count:holdN()});CAR.hold={}}CAR.st.lost++;syncVeh()}
