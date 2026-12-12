// ---------------------------------------------------------------- wildlife: deer, elk and wild goats that live, breed and can be hunted out of a valley
const WILD={deer:{hp:2,meat:2,col:[.55,.4,.26],s:.8,spd:11},elk:{hp:4,meat:4,col:[.42,.3,.2],s:1.15,spd:9,trophy:1},goat:{hp:2,meat:1,col:[.82,.8,.74],s:.6,spd:8,high:1}};
const WZN=4,wzOf=(x,z)=>clamp(Math.floor((x+MAPR)/(MAPR*2/WZN)),0,WZN-1)+clamp(Math.floor((z+MAPR)/(MAPR*2/WZN)),0,WZN-1)*WZN;
function wildPop(){if(!CAR)return[];if(!CAR.wild||CAR.wild.length!==WZN*WZN){CAR.wild=[];for(let i=0;i<WZN*WZN;i++)CAR.wild.push(+(rnd(.55,1)).toFixed(2));CAR.wildRes=(Math.random()*WZN*WZN)|0}return CAR.wild}
const wzCentre=i=>({x:-MAPR+(i%WZN+.5)*MAPR*2/WZN,z:-MAPR+((i/WZN|0)+.5)*MAPR*2/WZN});
function wildSpawn(h){const P=wildPop();const herds=new Set(G.ents.filter(e=>e.k==='wild'&&!e.dead).map(e=>e.herd));if(herds.size>=2)return;
  for(let t=0;t<12;t++){const a=rnd(0,TAU),d=rnd(650,1300),x=h.x+Math.cos(a)*d,z=h.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.95||Math.abs(z)>MAPR*.95)continue;const y=terrH(x,z);if(y<WATER+3)continue;
    if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<s.ro+200))continue;const zi=wzOf(x,z),pop=P[zi];const n=Math.round(pop*6);if(n<1)return;const sp=y>110?'goat':Math.random()<.3?'elk':'deer';const hid='w'+uid();
    for(let i=0;i<n;i++){const ex=x+rnd(-15,15),ez=z+rnd(-15,15);G.ents.push({k:'wild',sp,herd:hid,zi,x:ex,z:ez,y:groundAt(ex,ez),vx:0,vz:0,ry:rnd(0,TAU),ph:rnd(0,TAU),life:WILD[sp].hp})}return}}
function wildKill(e){e.dead=1;e.rz=Math.PI/2;e.deadT=0;const P=wildPop();P[e.zi]=+Math.max(0,P[e.zi]-.07).toFixed(2);CAR.wildK=(CAR.wildK||0)+1;
  for(const o of G.ents)if(o.k==='wild'&&o.herd===e.herd&&!o.dead){o.scare=4;const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz)||1;o.fx=dx/d;o.fz=dz/d}
  if(e.zi===CAR.wildRes&&!G.wildResT){G.wildResT=60;addRep('relief',-4,true);radio('ops','ops.wild_reserve');logE('log.wild_reserve')}}
{const us=updShots;updShots=function(dt){const W=G&&G.ents.filter(e=>e.k==='wild'&&!e.dead);const pre=W&&W.length?G.shots.map(s=>[s,s.x,s.y,s.z]):null;const r=us.apply(this,arguments);
  if(pre)for(const [s,ox,oy,oz] of pre)for(const e of W){if(e.dead)continue;if(segSphere(ox,oy,oz,s.x,s.y,s.z,e.x,e.y+.9*WILD[e.sp].s,e.z,1.1*WILD[e.sp].s+(s.k!=='g'?4:0))){e.life-=s.k==='g'?1:9;e.fl=.12;if(e.life<=0)wildKill(e);break}}return r}}
function updWild(dt){if(!G||!CAR||state!=='play')return;const h=HL;G.wildResT=Math.max(0,(G.wildResT||0)-dt);G.wildT=(G.wildT||0)-dt;if(h&&h.alive&&G.wildT<=0){G.wildT=6;wildSpawn(h)}
  const loud=h&&h.alive&&!h.onGround,agl=h&&h.alive?h.y-terrH(h.x,h.z):999;
  for(const e of G.ents){if(e.k!=='wild')continue;if(e.dead){e.deadT+=dt;continue}const W=WILD[e.sp];let ax=0,az=0;e.ph+=dt;
    if(h&&h.alive){const dx=e.x-h.x,dz=e.z-h.z,d=Math.hypot(dx,dz)||1;if(d<(loud&&agl<80?140:40)){e.scare=Math.max(e.scare||0,1.5);e.fx=dx/d;e.fz=dz/d}}
    if(e.scare>0&&e.fx!==undefined){ax+=e.fx*8;az+=e.fz*8}else{ax+=Math.sin(e.ph*.4+e.x)*.5;az+=Math.cos(e.ph*.33+e.z)*.5}e.scare=(e.scare||0)-dt;
    for(const o of G.ents){if(o===e||o.k!=='wild'||o.herd!==e.herd||o.dead)continue;const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz);if(d>12){ax+=dx/d*.6;az+=dz/d*.6}else if(d<3&&d>0){ax-=dx/d*2;az-=dz/d*2}}
    e.vx=(e.vx+ax*dt)*Math.pow(.6,dt);e.vz=(e.vz+az*dt)*Math.pow(.6,dt);const sp=Math.hypot(e.vx,e.vz),mx=e.scare>0?W.spd:1.6;if(sp>mx){e.vx*=mx/sp;e.vz*=mx/sp}
    const nx=e.x+e.vx*dt,nz=e.z+e.vz*dt;if(terrH(nx,nz)>WATER+.6){e.x=nx;e.z=nz}else{const v=e.vx;e.vx=-e.vz;e.vz=v;if(e.fx!==undefined){const f=e.fx;e.fx=-e.fz;e.fz=f}}e.y=groundAt(e.x,e.z);if(sp>.3)e.ry=Math.atan2(e.vx,e.vz)}
  if(h&&h.alive)G.ents=G.ents.filter(e=>e.k!=='wild'||!(e.dead?e.deadT>300:Math.hypot(e.x-h.x,e.z-h.z)>2600))}
function wildButcher(h,e){const W=WILD[e.sp];const H=holdOf();H.food=(H.food||0)+W.meat;e.gone=1;G.ents=G.ents.filter(x=>x!==e);if(W.trophy){CAR.troph=(CAR.troph||0)+1}const hunter=(h.mercs||[]).find(m=>m.quirk==='veteran'||m.role==='scout');
  radio('pilot',W.trophy?'pilot.wild_trophy':'pilot.wild_meat',{count:W.meat});logE('log.wild_butcher',{what:t('wild.'+e.sp),count:W.meat});if(hunter)hunter.mood=clamp(hunter.mood+3,0,100);saveCareer()}
function wildAction(h){if(!G||!landedOK(h))return null;let b=null,bd=16;for(const e of G.ents){if(e.k!=='wild'||!e.dead)continue;const d=Math.hypot(e.x-h.x,e.z-h.z);if(d<bd){bd=d;b=e}}if(!b)return null;return{k:'act.wild_butcher',v:{what:t('wild.'+b.sp)},fn:()=>wildButcher(h,b)}}
function wildDay(){const P=wildPop();for(let i=0;i<P.length;i++){const p=P[i];P[i]=+clamp(p+(p>.05?.03*p*(1.2-p)/.6+.01:0),0,1).toFixed(2)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='wild')return d2(e,s);const W=WILD[e.sp],k=W.s,col=e.fl>0?[1,.6,.5]:W.col,bob=!e.dead&&Math.hypot(e.vx,e.vz)>3?Math.abs(Math.sin(e.ph*10))*.2*k:0,rz=e.dead?Math.PI/2:0,lift=e.dead?.3:0;
  drawMesh(MESH.crate,model(e.x,e.y+bob+lift+.55*k,e.z,e.ry,0,rz,.7*k,.7*k,1.6*k),col);const fx=Math.sin(e.ry),fz=Math.cos(e.ry);
  if(!e.dead){drawMesh(MESH.crate,model(e.x+fx*1.1*k,e.y+bob+1.1*k,e.z+fz*1.1*k,e.ry,0,0,.4*k,.45*k,.55*k),col);if(W.trophy)drawMesh(MESH.pole,model(e.x+fx*1.1*k,e.y+bob+1.7*k,e.z+fz*1.1*k,e.ry,0,.5,.12,.6,.12),[.85,.8,.7])}}}
function wildMarketHTML(s){if(!CAR.troph||!s||s.type!=='town')return'';const cr=CAR.troph*320;return `<div class="item"><b>${th('wild.title')}</b><p class="small">${th('wild.troph_sell',{count:CAR.troph,cr:nf(cr)})}</p>`+B(th('wild.sell',{cr:nf(cr)}),()=>{money(cr);logE('log.wild_sold',{count:CAR.troph,cr:nf(cr)});CAR.troph=0;saveCareer();renderUI()},{k:'wildt'})+'</div>'}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+wildMarketHTML(SITE[G.market.site])}}
const wildResGrid=()=>{const c=wzCentre(CAR.wildRes||0);return String.fromCharCode(65+((c.x+MAPR)/800|0))+(((c.z+MAPR)/800|0)+1)};
function wildPilotHTML(){const P=wildPop();if(!P.length)return'';let lo=0,hi=0;P.forEach((p,i)=>{if(p<P[lo])lo=i;if(p>P[hi])hi=i});const avg=P.reduce((a,b)=>a+b,0)/P.length;
  return `<div class="item"><b>${th('wild.title')}</b> ${chip(th('wild.kills',{count:CAR.wildK||0}),'#ffd27a')}<p class="small">${th('wild.state',{n:Math.round(avg*100)})}</p>`+barH(avg,avg<.3?'#ff7a6a':'#9effb0')+(P[lo]<.25?`<p class="small warn">${th('wild.empty')}</p>`:'')+`<p class="small">${th('wild.reserve',{grid:wildResGrid()})}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+wildPilotHTML()}
