// ---------------------------------------------------------------- cattle muster: a rancher's herd is scattered over the hills; fly low behind the cattle to push them home into the pen, and don't spook them into bolting
const HD_COL=[[.3,.2,.13],[.12,.11,.1],[.86,.83,.76],[.58,.32,.18]],HD_PEN=26;
const hdOf=()=>CAR&&CAR.hd||null;
function hdChance(){const s=seasonOf();return s==='autumn'?.45:s==='spring'?.3:s==='summer'?.15:.05}
const hdLand=(x,z)=>Math.abs(x)<MAPR*.85&&Math.abs(z)<MAPR*.85&&terrH(x,z)>WATER+2&&!SITES.some(s=>Math.hypot(s.x-x,s.z-z)<(s.ro||200)+40);
function hdMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;let a0=rnd(0,TAU),pen=null;
  for(let i=0;i<30&&!pen;i++){const a=a0+i*.5,d=(s.ro||200)+90,x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(terrH(x,z)>WATER+2&&Math.abs(x)<MAPR*.85&&Math.abs(z)<MAPR*.85){pen={x,z};a0=a}}if(!pen)return null;
  const cows=[],ng=2+(Math.random()*2|0),n=8+(Math.random()*7|0);let tries=0;
  for(let gi=0;gi<ng&&tries<200;gi++){let c=null;while(!c&&tries++<200){const a=a0+rnd(-1,1),d=rnd(600,1300),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(hdLand(x,z))c={x,z}}if(!c)continue;
    const m=gi===ng-1?n-cows.length:Math.ceil(n/ng);for(let k=0;k<m&&cows.length<n;k++){const x=c.x+rnd(-18,18),z=c.z+rnd(-18,18);cows.push({x:+x.toFixed(1),z:+z.toFixed(1),st:0,c:(Math.random()*HD_COL.length)|0})}}
  if(cows.length<6)return null;return{site:s.id,px:+pen.x.toFixed(1),pz:+pen.z.toFixed(1),cows,per:Math.round((90+CAR.pilot.lvl*6)/10)*10,due:CAR.day+2}}
const hdCount=(H,st)=>H.cows.filter(c=>c.st===st).length;
function hdMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.hd);const H=hdOf();if(!H)return;G.marks.push({x:H.px,z:H.pz,k:'mark.hd_pen',hd:1});
  const free=H.cows.filter(c=>c.st===0);if(free.length){let x=0,z=0;for(const c of free){x+=c.x;z+=c.z}G.marks.push({x:x/free.length,z:z/free.length,k:'mark.hd_herd',hd:1})}}
function hdEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='cow'&&e.k!=='hpen');const H=hdOf();if(!H)return;
  G.ents.push({k:'hpen',x:H.px,z:H.pz,y:groundAt(H.px,H.pz)});H.cows.forEach((c,i)=>{if(c.st!==2)G.ents.push({k:'cow',i,x:c.x,z:c.z,y:groundAt(c.x,c.z),vx:0,vz:0,ry:rnd(0,TAU),ph:rnd(0,TAU)})})}
function hdTake(){const o=CAR.hdOff;if(!o||hdOf())return'no';CAR.hd=o;CAR.hdOff=null;CAR.hd.due=CAR.day+3;radio('ops','ops.hd_go',{place:siteName(o.site),count:o.cows.length});hdEnts();hdMarks();saveCareer();return'ok'}
function hdEnd(why){const H=hdOf();if(!H)return;CAR.hd=null;hdEnts();hdMarks();const s=SITE[H.site],n=hdCount(H,1),lost=hdCount(H,2),all=n===H.cows.length;let pay=Math.round(n*H.per*(why==='late'?.8:1)*(all?1.15:1)/10)*10;
  if(pay>0)money(pay);CAR.hdN=(CAR.hdN||0)+n;addXP(10+n*4);if(FAC[s.own]){if(all)addRep(s.own,2,true);else if(why==='late')addRep(s.own,-1,true);if(lost>2)addRep(s.own,-(lost-2),true)}
  if(n>0)CAR.hdBeef={site:H.site,until:CAR.day+4};CAR.st=CAR.st||{};CAR.st.hdLost=(CAR.st.hdLost||0)+lost;
  radio('pilot',pay>0?'pilot.hd_paid':'pilot.hd_none',{cr:nf(pay),count:n});logE('log.hd_end',{place:siteName(H.site),n,m:H.cows.length,cr:nf(pay)});saveCareer();return pay}
function updHerd(dt){const H=hdOf();if(!H||!G||state!=='play')return;if(!G.ents.some(e=>e.k==='hpen'))hdEnts();G.hdMk=(G.hdMk||0)-dt;if(G.hdMk<=0){G.hdMk=2;hdMarks()}
  const h=HL,live=h&&h.alive&&h.kind==='heli',agl=live?h.y-terrH(h.x,h.z):999,hs=live?Math.hypot(h.vx,h.vz):0,loud=live&&!h.onGround&&agl<60,crew=live&&(h.mercs||[]).some(m=>m.st==='ok');let near=false;
  for(const e of G.ents){if(e.k!=='cow')continue;const c=H.cows[e.i];if(!c)continue;e.ph+=dt;let ax=0,az=0;
    if(e.bolt>0){e.bolt-=dt;ax=e.fx*14;az=e.fz*14;if(e.bolt<=0)e.gone=1}
    else if(c.st===1){const dx=H.px-e.x,dz=H.pz-e.z,d=Math.hypot(dx,dz)||1;if(d>HD_PEN*.7){ax+=dx/d*3;az+=dz/d*3}else{ax+=Math.sin(e.ph*.3+e.i)*.6;az+=Math.cos(e.ph*.27+e.i)*.6}}
    else{let sc=false;if(live){const dx=e.x-h.x,dz=e.z-h.z,d=Math.hypot(dx,dz)||1;if(d<400)near=true;
        if(loud&&d<110){sc=true;e.fx=dx/d;e.fz=dz/d;ax+=e.fx*7*(1.4-d/110);az+=e.fz*7*(1.4-d/110);
          if(d<30&&agl<12&&hs>18&&Math.random()<dt*.6*(crew?.5:1)){c.st=2;e.bolt=20;CAR.st=CAR.st||{};radio('pilot','pilot.hd_bolt');continue}}}
      if(!sc){ax+=Math.sin(e.ph*.4+e.i*1.7)*.4;az+=Math.cos(e.ph*.33+e.i*2.3)*.4}
      for(const o of G.ents){if(o===e||o.k!=='cow')continue;const oc=H.cows[o.i];if(!oc||oc.st!==0)continue;const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz);if(d>8&&d<70){ax+=dx/d*.8;az+=dz/d*.8}else if(d<3&&d>0){ax-=dx/d*2;az-=dz/d*2}}
      e.sc=sc}
    e.vx=(e.vx+ax*dt)*Math.pow(.55,dt);e.vz=(e.vz+az*dt)*Math.pow(.55,dt);const mx=e.bolt>0?11:c.st===0&&e.sc?6.5:1.6,sp=Math.hypot(e.vx,e.vz);if(sp>mx){e.vx*=mx/sp;e.vz*=mx/sp}
    const nx=e.x+e.vx*dt,nz=e.z+e.vz*dt;if(terrH(nx,nz)>WATER+.6){e.x=nx;e.z=nz}else{const v=e.vx;e.vx=-e.vz;e.vz=v}e.y=groundAt(e.x,e.z);if(sp>.3)e.ry=Math.atan2(e.vx,e.vz);
    if(c.st!==2){c.x=+e.x.toFixed(1);c.z=+e.z.toFixed(1)}
    if(c.st===0&&Math.hypot(e.x-H.px,e.z-H.pz)<HD_PEN){c.st=1;G.hdIn=(G.hdIn||0)+1;if(!(G.hdInT>0)){G.hdInT=8;radio('pilot','pilot.hd_in',{count:hdCount(H,1),m:H.cows.length})}}}
  G.hdInT=Math.max(0,(G.hdInT||0)-dt);G.ents=G.ents.filter(e=>!(e.k==='cow'&&e.gone));
  if(near&&live&&!h.onGround)G.prompt={k:'ui.hd_push',age:0};
  if(!H.cows.some(c=>c.st===0)){radio('pilot','pilot.hd_all');hdEnd('done')}}
function hdAction(h){if(!G||!landedOK(h))return null;const H=hdOf();if(!H||!atTown(h,H.site)||!hdCount(H,1))return null;
  return{k:'act.hd_report',v:{count:hdCount(H,1)},fn:()=>{hdEnd('done')}}}
function hdDay(){const H=hdOf();if(H){if(CAR.day>H.due)hdEnd('late');return}if(CAR.hdBeef&&CAR.day>CAR.hdBeef.until)CAR.hdBeef=null;
  if(CAR.hdOff&&CAR.day>CAR.hdOff.due)CAR.hdOff=null;if(!CAR.hdOff&&CAR.day>1&&Math.random()<hdChance())CAR.hdOff=hdMake()}
{const f=midPrice;midPrice=function(s,g){let k=f(s,g);const b=CAR&&CAR.hdBeef;if(b&&s&&s.id===b.site&&g==='food')k*=.9;return k}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='hpen'){for(let i=0;i<16;i++){const a=i/16*TAU,x=e.x+Math.cos(a)*HD_PEN,z=e.z+Math.sin(a)*HD_PEN;drawMesh(MESH.pole,model(x,groundAt(x,z)+.6,z,0,0,0,.14,1.2,.14),[.5,.38,.24])}return}
  if(e.k!=='cow')return d2(e,s);const H=hdOf(),c=H&&H.cows[e.i],col=HD_COL[c?c.c:0],run=Math.hypot(e.vx,e.vz)>3,bob=run?Math.abs(Math.sin(e.ph*9))*.18:0;
  drawMesh(MESH.crate,model(e.x,e.y+bob+.8,e.z,e.ry,0,0,.85,.8,1.8),col);const fx=Math.sin(e.ry),fz=Math.cos(e.ry);drawMesh(MESH.crate,model(e.x+fx*1.15,e.y+bob+1.15,e.z+fz*1.15,e.ry,0,0,.45,.5,.6),col)}}
function hdHTML(){const H=hdOf(),o=CAR.hdOff;if(!H&&!o)return'';let s=`<div class="item"><b>${th('hd.title')}</b>`+(CAR.hdN?` ${chip(th('hd.heads',{count:CAR.hdN}),'#e8d3a8')}`:'');
  if(H)s+=`<p>${th('hd.on',{place:siteName(H.site),n:hdCount(H,1),m:H.cows.length,cr:nf(H.per)})}</p>`+(hdCount(H,2)?`<p class="warn small">${th('hd.lost',{count:hdCount(H,2)})}</p>`:'')+`<p class="small">${th('hd.how')}</p><p class="small">${th('hd.due',{d:H.due})}</p>`;
  else s+=`<p>${th('hd.offer',{place:siteName(o.site),count:o.cows.length,cr:nf(o.per)})}</p>`+B(th('hd.take'),()=>{hdTake();renderUI()},{k:'hdt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+hdHTML()}
