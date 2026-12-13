// ---------------------------------------------------------------- well blowouts: a gas well in the hills has blown and caught, a roaring column of flame. Its owners want it out. Cool the wellhead with bucket after bucket of river water, and while it is cool, hover right over the flames and lower the capping charge on its line. Then get clear before the fuse runs out. Stay too long close to the fire and the heat cooks your aircraft
const BW_R=25,BW_HOT=40,BW_FUSE=8,BW_SAFE=150,BW_CAP=60;
const bwOf=()=>CAR&&CAR.bw||null;
function bwMake(){const B=SITE.base;let p=null;for(let i=0;i<12&&!p;i++){const q=landSpot(B.x,B.z,rnd(1500,4000));if(q&&terrH(q.x,q.z)>WATER+8&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<500))p=q}if(!p)return null;
  const f=pick(FACS.filter(x=>x!=='relief'&&FAC[x]&&!hostileTo(x)));if(!f)return null;return{x:p.x,z:p.z,f,per:Math.round((900+CAR.pilot.lvl*60)/50)*50,st:'cool',heat:100,capT:0,hold:0,fuse:0,due:CAR.day+1}}
function bwTake(){const o=CAR.bwOff;if(!o||bwOf())return'no';o.due=CAR.day+3;CAR.bw=o;CAR.bwOff=null;radio('ops','ops.bw_go',{fac:facName(o.f)});bwMarks();saveCareer();return'ok'}
function bwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bw2);const J=bwOf();if(J)G.marks.push({x:J.x,z:J.z,k:'mark.bw',bw2:1})}
function bwSpawn(){const J=bwOf();if(!G)return;let e=G.ents.find(x=>x.k==='bwwell');if(!J){if(e)G.ents=G.ents.filter(x=>x.k!=='bwwell');return}if(!e){e={k:'bwwell',x:J.x,z:J.z,y:terrH(J.x,J.z)};G.ents.push(e)}}
function bwDrop(h){const J=bwOf();if(!J||J.st!=='cool'||!h.bucket)return 0;if(Math.hypot(J.x-h.x,J.z-h.z)>BW_R+10||h.y-terrH(h.x,h.z)>70)return 0;h.bucket=0;J.heat=Math.max(0,J.heat-30);
  for(let i=0;i<24;i++)emit(J.x+rnd(-6,6),terrH(J.x,J.z)+2,J.z+rnd(-6,6),0,rnd(4,8),0,2.5,3,9,.9,.9,.92,.3,2,-.2);if(J.heat<=0){J.st='cap';J.capT=BW_CAP;radio('pilot','pilot.bw_cool',{s:BW_CAP})}else radio('pilot','pilot.bw_drop',{n:Math.round(J.heat)});saveCareer();return 1}
function bwOut(){const J=bwOf();if(!J)return 0;CAR.bw=null;money(J.per);addXP(50);addRep(J.f,2,true);deed('dare');CAR.bwN=(CAR.bwN||0)+1;radio('ops','ops.bw_out',{fac:facName(J.f),cr:nf(J.per)});logE('log.bw_out',{cr:nf(J.per)});bwMarks();bwSpawn();saveCareer();return J.per}
function updBlow(dt){const J=bwOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.bw2))bwMarks();G.bwT=(G.bwT||0)-dt;if(G.bwT<=0){G.bwT=1;bwSpawn()}
  const h=HL,gy=terrH(J.x,J.z);if(h&&Math.hypot(J.x-h.x,J.z-h.z)<2500&&(J.st==='cool'||J.st==='cap')){const big=J.st==='cool',n=big&&Math.random()<.5?2:1;for(let i=0;i<n;i++)emit(J.x+rnd(-1.5,1.5),gy+3,J.z+rnd(-1.5,1.5),rnd(-1,1),big?rnd(14,22):rnd(4,7),rnd(-1,1),rnd(1,1.8),rnd(2,4),rnd(5,9),1,rnd(.35,.6),.1,.4,2,-.6)}
  if(J.st==='cool')J.heat=Math.min(100,J.heat+dt*1.5);
  if(J.st==='cap'){J.capT-=dt;if(J.capT<=0){J.st='cool';J.heat=40;J.hold=0;radio('pilot','pilot.bw_relit')}}
  if(J.st==='fuse'){J.fuse-=dt;const d=h?Math.hypot(J.x-h.x,J.z-h.z):1e9;G.prompt={k:'ui.bw_fuse',v:{s:Math.max(0,Math.ceil(J.fuse)),n:BW_SAFE},age:0};
    if(J.fuse<=0){for(let i=0;i<40;i++)emit(J.x+rnd(-5,5),gy+2,J.z+rnd(-5,5),rnd(-8,8),rnd(6,20),rnd(-8,8),2,3,10,.4,.38,.35,.3,2,-.1);if(h&&h.alive&&d<BW_SAFE)hurt(h,30,'blast');return bwOut()}return}
  if(!h||h.kind!=='heli'||!h.alive)return;if(h.bucket&&!h.onGround)bwDrop(h);
  const d=Math.hypot(J.x-h.x,J.z-h.z),agl=h.y-gy;if(J.st==='cool'&&d<BW_HOT&&agl<50){hurt(h,dt*4,'fire');G.prompt={k:'ui.bw_hot',age:0}}
  if(J.st==='cap'){if(d<10&&agl<20&&!h.onGround&&Math.hypot(h.vx,h.vz)<3){J.hold+=dt;G.prompt={k:'ui.bw_cap',v:{n:Math.min(99,Math.round(J.hold/3*100))},age:0};if(J.hold>=3){J.st='fuse';J.fuse=BW_FUSE;radio('pilot','pilot.bw_set',{s:BW_FUSE});saveCareer()}}
    else{J.hold=0;if(d<400)G.prompt={k:'ui.bw_capgo',v:{s:Math.ceil(J.capT)},age:0}}}}
function bwDay(){const J=bwOf();if(J){if(CAR.day>=J.due){CAR.bw=null;addRep(J.f,-2,true);radio('ops','ops.bw_late',{fac:facName(J.f)});bwMarks();bwSpawn();saveCareer()}return}
  if(CAR.bwOff&&CAR.day>CAR.bwOff.due)CAR.bwOff=null;if(!CAR.bwOff&&CAR.day>6&&Math.random()<.04)CAR.bwOff=bwMake()}
function bwHTML(){const J=bwOf(),o=CAR.bwOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('bw.title')}</b>`+(CAR.bwN?` ${chip(th('bw.n',{count:CAR.bwN}),'#b8f0a0')}`:'');const how=`<p class="small">${th('bw.how',{n:BW_SAFE})}</p>`;
  if(J)s+=`<p>${J.st==='cool'?th('bw.cool',{n:Math.round(J.heat)}):th('bw.cap')}</p>`+how;
  else s+=`<p>${th('bw.offer',{fac:facName(o.f),cr:nf(o.per)})}</p>`+how+B(th('bw.take'),()=>{bwTake();renderUI()},{k:'bwtk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+bwHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='bwwell')return d2(e,s);drawMesh(MESH.mast,model(e.x+9,e.y,e.z,0,0,0,.8,.7,.8),[.35,.32,.3]);drawMesh(MESH.drum,model(e.x-8,e.y,e.z+5,0,0,0,1,1,1),[.3,.28,.25]);
  drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,2,1.2,2),[.25,.22,.2]);drawMesh(MESH.truck,model(e.x-14,e.y,e.z-10,.6,0,0,1,1,1),[.3,.3,.32])}}
