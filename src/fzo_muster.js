// ---------------------------------------------------------------- mustering: herd a rancher's stock across the hills with rotor wash and noise, into a pen
const mstOf=()=>CAR&&CAR.must||null;
function mstMake(){const towns=SITES.filter(s=>s.type==='town'&&!(FAC[s.own]&&hostileTo(s.own)));const s=pick(towns);if(!s)return null;
  const p=landSpot(s.x+rnd(-1,1)*420,s.z+rnd(-1,1)*420,60);if(!p)return null;let h=null;for(let i=0;i<20&&!h;i++){const a=rnd(0,TAU),d=rnd(900,1500);h=landSpot(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,80)}if(!h)return null;
  const n=6+Math.floor(Math.random()*7);return{site:s.id,f:FAC[s.own]?s.own:null,n,x:h.x,z:h.z,px:p.x,pz:p.z,per:Math.round((160+CAR.pilot.lvl*20)/10)*10,due:CAR.day+2,cows:null,dead:0}}
function mstTake(){const o=CAR.mustOffer;if(!o||mstOf())return'no';CAR.must=o;CAR.mustOffer=null;o.due=CAR.day+3;o.cows=[];for(let i=0;i<o.n;i++){const a=rnd(0,TAU),d=rnd(0,30);o.cows.push({x:o.x+Math.cos(a)*d,z:o.z+Math.sin(a)*d,c:Math.floor(Math.random()*3)})}
  logE('log.mst_take',{n:o.n,place:siteName(o.site)});radio('pilot','pilot.mst_go',{place:siteName(o.site)});mstSync(true);return'ok'}
const COWC=[[.42,.27,.16],[.12,.11,.1],[.85,.82,.76]];
function mstSync(force){const M=mstOf();if(!G)return;if(!M||!M.cows){G.ents=G.ents.filter(e=>e.k!=='cow');G.marks=(G.marks||[]).filter(k=>!k.mst);return}
  if(force||!G.ents.some(e=>e.k==='cow')){G.ents=G.ents.filter(e=>e.k!=='cow');M.cows.forEach((c,i)=>{if(c.dead)return;G.ents.push({k:'cow',i,x:c.x,z:c.z,y:groundAt(c.x,c.z),vx:0,vz:0,ry:rnd(0,TAU),c:c.c,pen:c.pen,ph:rnd(0,TAU)})})}
  if(!G.marks||!G.marks.some(k=>k.mst)){G.marks=(G.marks||[]).filter(k=>!k.mst);G.marks.push({x:M.px,z:M.pz,k:'mark.mst_pen',mst:1});const c=mstCentre();if(c)G.marks.push({x:c.x,z:c.z,k:'mark.mst_herd',mst:2})}}
function mstCentre(){const cs=G&&G.ents.filter(e=>e.k==='cow'&&!e.pen);if(!cs||!cs.length)return null;let x=0,z=0;for(const c of cs){x+=c.x;z+=c.z}return{x:x/cs.length,z:z/cs.length}}
function updMuster(dt){const M=mstOf();if(!G)return;if(!M){if(G.ents.some(e=>e.k==='cow'))mstSync();return}mstSync();const h=HL,cows=G.ents.filter(e=>e.k==='cow');if(!cows.length)return;
  const cen=mstCentre();if(cen){const mk=G.marks.find(k=>k.mst===2);if(mk){mk.x=cen.x;mk.z=cen.z}}
  const agl=h&&h.alive?h.y-terrH(h.x,h.z):999,loud=h&&h.alive&&!h.onGround;
  for(const e of cows){let ax=0,az=0;e.ph+=dt;
    if(e.pen){const dx=e.x-M.px,dz=e.z-M.pz,d=Math.hypot(dx,dz);if(d>30){ax-=dx/d*3;az-=dz/d*3}ax+=Math.sin(e.ph*.3)*.3;az+=Math.cos(e.ph*.37)*.3}
    else{if(loud&&agl<45){const dx=e.x-h.x,dz=e.z-h.z,d=Math.hypot(dx,dz)||1;if(d<110){const k=(110-d)/110*(agl<20?16:10);let fx=dx/d,fz=dz/d;if(cen){const cx=cen.x-h.x,cz=cen.z-h.z,cl=Math.hypot(cx,cz)||1;fx=fx*.3+cx/cl*.7;fz=fz*.3+cz/cl*.7;const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl}ax+=fx*k;az+=fz*k;e.scare=2;e.fx=fx;e.fz=fz}
        if(d<7&&agl<5&&!e.dead){e.dead=1;M.cows[e.i].dead=1;M.dead++;rumble(.4,.2);for(let i=0;i<10;i++)emit(e.x,e.y+1,e.z,rnd(-3,3),rnd(1,4),rnd(-3,3),.6,.4,1,.5,.05,.05,.5,1,1);logE('log.mst_dead');continue}}
      if(cen){const dx=cen.x-e.x,dz=cen.z-e.z,d=Math.hypot(dx,dz)||1;if(d>12){const k=(e.scare>0?3:.6)*Math.min(3,d/25);ax+=dx/d*k;az+=dz/d*k}}
      for(const o of cows){if(o===e)continue;const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz);if(d<4&&d>0){ax+=dx/d*(4-d);az+=dz/d*(4-d)}if(d<30&&o.scare>1.2&&!o.pen&&o.fx!==undefined&&!(e.scare>1.2)){e.scare=Math.max(e.scare||0,1.3);e.fx=o.fx;e.fz=o.fz}}
      if(e.scare>0&&e.fx!==undefined){ax+=e.fx*4;az+=e.fz*4}
      if(!(e.scare>0)){ax+=Math.sin(e.ph*.5+e.i)*.4;az+=Math.cos(e.ph*.43+e.i)*.4}e.scare=(e.scare||0)-dt;
      if(Math.hypot(e.x-M.px,e.z-M.pz)<30){e.pen=1;M.cows[e.i].pen=1;radio('pilot','pilot.mst_in',{n:cows.filter(c=>c.pen).length,of:M.n-M.dead})}}
    e.vx=(e.vx+ax*dt)*Math.pow(.55,dt);e.vz=(e.vz+az*dt)*Math.pow(.55,dt);const sp=Math.hypot(e.vx,e.vz),mx=e.pen?1.5:(e.scare>0?9:2);if(sp>mx){e.vx*=mx/sp;e.vz*=mx/sp}
    const nx=e.x+e.vx*dt,nz=e.z+e.vz*dt;if(terrH(nx,nz)>WATER+.6){e.x=nx;e.z=nz}else{const vx=e.vx;e.vx=-e.vz;e.vz=vx;if(e.fx!==undefined){const f=e.fx;e.fx=-e.fz;e.fz=f}}e.y=groundAt(e.x,e.z);if(sp>.3)e.ry=Math.atan2(e.vx,e.vz);
    if(e.scare>0&&sp>5&&Math.random()<dt*3)emit(e.x,e.y+.3,e.z,rnd(-1,1),rnd(.5,1.5),rnd(-1,1),1.2,1,3,.55,.48,.36,.8,2,-.1);
    const c=M.cows[e.i];c.x=e.x;c.z=e.z}
  G.ents=G.ents.filter(e=>!(e.k==='cow'&&e.dead));
  const live=M.n-M.dead,pen=M.cows.filter(c=>c.pen&&!c.dead).length;
  if(h&&dist2(h,{x:M.px,z:M.pz})<1600*1600){G.mstP=(G.mstP||0)-dt;if(G.mstP<=0){G.mstP=4;G.prompt={k:'ui.mst_count',v:{n:pen,of:live},age:0}}}
  if(live<=0)return mstEnd(false);if(pen>=live)mstEnd(true)}
function mstEnd(all){const M=mstOf();if(!M)return;CAR.must=null;const pen=M.cows.filter(c=>c.pen&&!c.dead).length;let pay=pen*M.per;if(all&&!M.dead)pay=Math.round(pay*1.2);
  if(pay>0)money(pay);if(M.f)addRep(M.f,all?(M.dead?1:3):-2,true);addXP(all?60:20);logE(all?'log.mst_done':'log.mst_part',{n:pen,cr:nf(pay)});radio('pilot',all?'pilot.mst_done':'pilot.mst_part',{n:pen,cr:nf(pay)});mstSync();saveCareer()}
function mstDay(){const M=mstOf();if(M){if(CAR.day>M.due){const pen=M.cows.filter(c=>c.pen&&!c.dead).length;CAR.must=null;const pay=Math.round(pen*M.per*.5);if(pay)money(pay);if(M.f)addRep(M.f,-3,true);logE('log.mst_late',{n:pen,cr:nf(pay)});mstSync()}return}
  if(CAR.mustOffer&&CAR.day>CAR.mustOffer.due)CAR.mustOffer=null;if(!CAR.mustOffer&&CAR.day>2&&Math.random()<.35)CAR.mustOffer=mstMake()}
function mstHTML(){const M=mstOf(),o=CAR.mustOffer;if(!M&&!o)return'';let h=`<div class="item"><b>${th('mst.title')}</b>`;
  if(M){const pen=M.cows.filter(c=>c.pen&&!c.dead).length;h+=`<p>${th('mst.on',{place:siteName(M.site),n:pen,of:M.n-M.dead,count:Math.max(0,M.due-CAR.day),cr:nf(M.per)})}</p>${barH(pen/Math.max(1,M.n-M.dead),'#9effb0')}<p class="small">${th('mst.how')}</p>`}
  else{h+=`<p>${th('mst.offer',{place:siteName(o.site),n:o.n,cr:nf(o.per)})}</p>`+B(th('mst.take'),()=>{mstTake();renderUI()},{k:'mstt',cls:'primary'})}
  return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+mstHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='cow')return d2(e,s);const col=COWC[e.c]||COWC[0],bob=Math.hypot(e.vx,e.vz)>2?Math.abs(Math.sin(e.ph*9))*.15:0;
  drawMesh(MESH.crate,model(e.x,e.y+bob,e.z,e.ry,0,0,1.1,1.1,2.1),col);const fx=Math.sin(e.ry),fz=Math.cos(e.ry);drawMesh(MESH.crate,model(e.x+fx*1.5,e.y+.5+bob,e.z+fz*1.5,e.ry,0,0,.6,.7,.7),col);}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='mpen')return d2(e,s);for(let i=0;i<14;i++){const a=i/14*TAU,x=e.x+Math.cos(a)*32,z=e.z+Math.sin(a)*32;drawMesh(MESH.pole,model(x,groundAt(x,z),z,a,0,0,.35,.25,.35),[.45,.33,.2])}}}
{const ms=mstSync;mstSync=function(f){ms(f);if(!G)return;const M=mstOf();const has=G.ents.find(e=>e.k==='mpen');if(!M){if(has)G.ents=G.ents.filter(e=>e.k!=='mpen');return}if(!has)G.ents.push({k:'mpen',x:M.px,z:M.pz,y:groundAt(M.px,M.pz)})}}
