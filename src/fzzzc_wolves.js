// ---------------------------------------------------------------- wolf packs: a pack settles near a town and takes its livestock; drive it off by flying low over it until it leaves, or shoot it, and the ranchers pay either way
const WOLF_COL=[.46,.45,.43],WOLF_SC=25;
const wolfOf=()=>CAR&&CAR.wolf||null;
function wolfMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;
  for(let i=0;i<40;i++){const a=rnd(0,TAU),d=(s.ro||200)+rnd(300,700),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<=WATER+2)continue;
    return{site:s.id,x:+x.toFixed(1),z:+z.toFixed(1),n:3+(Math.random()*4|0),dead:0,sc:0,day:CAR.day,pay:Math.round((300+CAR.pilot.lvl*25)/50)*50}}return null}
function wolfMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.wolf);const W=wolfOf();if(W)G.marks.push({x:W.x,z:W.z,k:'mark.wolf',wolf:1})}
function wolfEnd(why){const W=wolfOf();if(!W)return 0;CAR.wolf=null;if(G)G.ents=G.ents.filter(e=>e.k!=='wolf');wolfMarks();const o=SITE[W.site].own;let pay=0;
  if(why!=='gone'){pay=W.pay;money(pay);addXP(40);if(FAC[o])addRep(o,2,true);CAR.wolfN=(CAR.wolfN||0)+1}
  radio(why==='gone'?'ops':'pilot',why==='gone'?'ops.wolf_gone':why==='shot'?'pilot.wolf_shot':'pilot.wolf_driven',{place:siteName(W.site),cr:nf(pay)});logE(why==='gone'?'log.wolf_gone':'log.wolf_done',{place:siteName(W.site),cr:nf(pay)});saveCareer();return pay}
function wolfDay(){const W=wolfOf();if(W){W.lost=(W.lost||0)+1;if(CAR.day-W.day>6)wolfEnd('gone');return}
  if(CAR.day>2&&Math.random()<(seasonOf()==='winter'?.22:.1)){CAR.wolf=wolfMake();if(CAR.wolf){radio('ops','ops.wolf_pack',{place:siteName(CAR.wolf.site)});wolfMarks()}}}
function wolfSpawn(){const W=wolfOf();const alive=W.n-W.dead;for(let i=0;i<alive;i++){const x=W.x+rnd(-25,25),z=W.z+rnd(-25,25);G.ents.push({k:'wolf',x,z,y:groundAt(x,z),vx:0,vz:0,ry:rnd(0,TAU),ph:rnd(0,TAU),life:2})}}
{const us=updShots;updShots=function(dt){const Ws=G&&G.ents.filter(e=>e.k==='wolf'&&!e.dead);const pre=Ws&&Ws.length?G.shots.map(s=>[s,s.x,s.y,s.z]):null;const r=us.apply(this,arguments);
  if(pre)for(const [s,ox,oy,oz] of pre)for(const e of Ws){if(e.dead)continue;if(segSphere(ox,oy,oz,s.x,s.y,s.z,e.x,e.y+.6,e.z,1+(s.k!=='g'?4:0))){e.life-=s.k==='g'?1:9;if(e.life<=0)wolfKill(e);break}}return r}}
function wolfKill(e){const W=wolfOf();e.dead=1;e.deadT=0;if(!W)return;W.dead++;if(W.dead*2>=W.n)wolfEnd('shot')}
function updWolves(dt){const W=wolfOf();if(!W||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.wolf))wolfMarks();const h=HL;const ws=G.ents.filter(e=>e.k==='wolf');
  if(!ws.length){if(h&&h.alive&&Math.hypot(W.x-h.x,W.z-h.z)<2000)wolfSpawn();return}if(h&&h.alive&&Math.hypot(W.x-h.x,W.z-h.z)>2600){G.ents=G.ents.filter(e=>e.k!=='wolf'||e.dead);return}
  const loud=h&&h.alive&&!h.onGround&&h.y-terrH(h.x,h.z)<60;let fleeing=false;
  for(const e of ws){if(e.dead){e.deadT+=dt;continue}e.ph+=dt;let ax=0,az=0;const hx0=W.x-e.x,hz0=W.z-e.z,hd=Math.hypot(hx0,hz0)||1;
    if(loud){const dx=e.x-h.x,dz=e.z-h.z,d=Math.hypot(dx,dz)||1;if(d<90){ax+=dx/d*10;az+=dz/d*10;fleeing=true}}
    if(hd>150){ax+=hx0/hd*2;az+=hz0/hd*2}else{ax+=Math.sin(e.ph*.5+e.x)*.8;az+=Math.cos(e.ph*.4+e.z)*.8}
    for(const c of G.ents)if(c.k==='cow'){const dx=c.x-e.x,dz=c.z-e.z,d=Math.hypot(dx,dz);if(d<60&&d>0){c.vx+=dx/d*4*dt;c.vz+=dz/d*4*dt}}
    e.vx=(e.vx+ax*dt)*Math.pow(.5,dt);e.vz=(e.vz+az*dt)*Math.pow(.5,dt);const sp=Math.hypot(e.vx,e.vz),mx=fleeing?12:3;if(sp>mx){e.vx*=mx/sp;e.vz*=mx/sp}
    const nx=e.x+e.vx*dt,nz=e.z+e.vz*dt;if(terrH(nx,nz)>WATER+.6){e.x=nx;e.z=nz}e.y=groundAt(e.x,e.z);if(sp>.3)e.ry=Math.atan2(e.vx,e.vz)}
  if(fleeing){W.sc+=dt;G.prompt={k:'ui.wolf_push',v:{n:Math.round(W.sc/WOLF_SC*100)},age:0};if(W.sc>=WOLF_SC)wolfEnd('driven')}
  else if(h&&h.alive&&Math.hypot(W.x-h.x,W.z-h.z)<500)G.prompt={k:'ui.wolf_near',age:0}}
{const f=midPrice;midPrice=function(s,g){let k=f(s,g);const W=CAR&&CAR.wolf;if(W&&s&&s.id===W.site&&g==='food')k*=1.12;return k}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='wolf')return d2(e,s);const run=Math.hypot(e.vx,e.vz)>4,bob=run&&!e.dead?Math.abs(Math.sin(e.ph*12))*.15:0,rz=e.dead?Math.PI/2:0;
  drawMesh(MESH.crate,model(e.x,e.y+bob+.45,e.z,e.ry,0,rz,.4,.45,1.2),WOLF_COL);if(!e.dead){const fx=Math.sin(e.ry),fz=Math.cos(e.ry);drawMesh(MESH.crate,model(e.x+fx*.75,e.y+bob+.7,e.z+fz*.75,e.ry,0,0,.3,.3,.45),WOLF_COL)}}}
function wolfHTML(){const W=wolfOf();if(!W&&!CAR.wolfN)return'';let s=`<div class="item"><b>${th('wolf.title')}</b>`+(CAR.wolfN?` ${chip(th('wolf.count',{count:CAR.wolfN}),'#cfd8e0')}`:'');
  if(W)s+=`<p>${th('wolf.on',{place:siteName(W.site),count:W.n-W.dead,cr:nf(W.pay)})}</p><p class="small">${th('wolf.how')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+wolfHTML()}
