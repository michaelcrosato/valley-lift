// ---------------------------------------------------------------- the dust storm: a relief convoy is lost in a dust storm out in the open. The drivers can't see the road, only your landing light. Fly low and slow ahead of them and they'll follow you to town. Bandits pay well to have you lead the trucks into their ambush instead
const dvOf=()=>CAR&&CAR.dv||null;
const DV_N=3,DV_V=10,DV_SEE=120,DV_LOW=60,DV_GAP=22,DV_HOME=150,DV_AMB=100,DV_LIMIT=900;
function dvDry(ax,az,bx,bz){for(let i=0;i<=40;i++){const t=i/40;if(terrH(ax+(bx-ax)*t,az+(bz-az)*t)<=WATER+1)return false}return true}
function dvMake(){const tw=towns();for(let k=0;k<40;k++){const D=pick(tw);if(!D)continue;const p=landSpot(D.x,D.z,rnd(2000,3000));if(!p||!dvDry(p.x,p.z,D.x,D.z))continue;const tr=[];for(let i=0;i<DV_N;i++)tr.push({x:p.x-i*DV_GAP,z:p.z});
    return{town:D.id,x:p.x,z:p.z,tr,st:'offer',t:0,amb:null,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function dvStart(){if(dvOf())return null;const J=dvMake();if(!J)return null;CAR.dv=J;radio('ops','ops.dv_call',{town:siteName(J.town)});dvMarks();saveCareer();return J}
function dvTake(){const J=dvOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.dv_take',{town:siteName(J.town),s:DV_LIMIT});dvEnts();dvMarks();saveCareer();return'ok'}
function dvMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.dv2);const J=dvOf();if(!J)return;const L=J.tr[0];G.marks.push({x:L.x,z:L.z,k:'mark.dv_convoy',dv2:1});if(J.st!=='on')return;
  if(J.amb)G.marks.push({x:J.amb.x,z:J.amb.z,k:'mark.dv_ambush',dv2:1});else{const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.dv_town',dv2:1})}}
function dvEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='dvtruck');const J=dvOf();if(!J||J.st!=='on')return;J.tr.forEach((q,i)=>G.ents.push({k:'dvtruck',i,x:q.x,z:q.z,y:terrH(q.x,q.z),a:0}))}
function dvDeal(){const J=dvOf();if(!J||J.st!=='on'||J.amb)return'no';const L=J.tr[0],T=SITE[J.town];let p=null;for(let k=0;k<20&&!p;k++){const q=landSpot((L.x+T.x)/2,(L.z+T.z)/2,rnd(50,300));if(q&&dvDry(L.x,L.z,q.x,q.z)&&Math.hypot(q.x-T.x,q.z-T.z)>DV_HOME*3)p=q}if(!p)p={x:L.x+(T.x-L.x)*.5,z:L.z+(T.z-L.z)*.5};J.amb={x:p.x,z:p.z};deed('ruth',1);radio('ops','ops.dv_deal');dvMarks();saveCareer();return'ok'}
function dvHome(){const J=dvOf();if(!J)return;const cr=J.per*4;money(cr);addXP(18);deed('mercy',1);addRep('relief',2,true);radio('ops','ops.dv_home',{cr:nf(cr),town:siteName(J.town)});logE('log.dv_home',{cr:nf(cr)});dvEnd('home')}
function dvAmbush(){const J=dvOf();if(!J)return;const cr=J.per*5;money(cr);addRep('relief',-4,true);radio('ops','ops.dv_ambush',{cr:nf(cr)});logE('log.dv_ambush',{cr:nf(cr)});dvEnd('sold')}
function dvEnd(how){const J=dvOf();if(!J)return;if(how==='late')radio('ops','ops.dv_late');CAR.dvN=(CAR.dvN||0)+1;CAR.dvK=CAR.dvK||{home:0,sold:0};if(CAR.dvK[how]!=null)CAR.dvK[how]++;
  CAR.dv=null;if(G)G.ents=G.ents.filter(e=>e.k!=='dvtruck');dvMarks();saveCareer()}
function updDust(dt){const J=dvOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='dvtruck'))dvEnts();J.t+=dt;if(J.t>=DV_LIMIT){dvEnd('late');return}const h=HL,L=J.tr[0];
  for(let i=0;i<3;i++)emit(L.x+rnd(-80,80),terrH(L.x,L.z)+rnd(1,20),L.z+rnd(-80,80),rnd(4,8),rnd(-.5,.5),rnd(-2,2),3,4,10,.7,.58,.42,.3,2,0);
  if(h&&h.kind==='heli'&&!h.onGround){const dx=h.x-L.x,dz=h.z-L.z,d=Math.hypot(dx,dz),agl=h.y-terrH(h.x,h.z);
    if(d<DV_SEE&&agl<DV_LOW){if(d>15){const st=Math.min(d-15,DV_V*dt),nx=L.x+dx/d*st,nz=L.z+dz/d*st;if(terrH(nx,nz)>WATER+.5){L.x=nx;L.z=nz;L.a=Math.atan2(dx,dz)}}}else if(d<DV_SEE*3)G.prompt={k:'ui.dv_light',v:{m:DV_LOW},age:0}}
  for(let i=1;i<J.tr.length;i++){const P=J.tr[i-1],Q=J.tr[i],dx=P.x-Q.x,dz=P.z-Q.z,d=Math.hypot(dx,dz);if(d>DV_GAP){const st=Math.min(d-DV_GAP,DV_V*1.3*dt);Q.x+=dx/d*st;Q.z+=dz/d*st;Q.a=Math.atan2(dx,dz)}}
  for(const e of G.ents)if(e.k==='dvtruck'){const q=J.tr[e.i];e.x=q.x;e.z=q.z;e.y=terrH(q.x,q.z);e.a=q.a||0}if(!G.marks.some(k=>k.dv2)||Math.random()<.05)dvMarks();
  if(J.amb&&Math.hypot(L.x-J.amb.x,L.z-J.amb.z)<DV_AMB){dvAmbush();return}const T=SITE[J.town];if(T&&Math.hypot(L.x-T.x,L.z-T.z)<DV_HOME)dvHome()}
function dvDay(){const J=dvOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.dv=null;dvMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se!=='summer'&&se!=='autumn')return;if(CAR.day>6&&Math.random()<.04)dvStart()}
function dvHTML(){const J=dvOf();if(!J&&!CAR.dvN)return'';const K=CAR.dvK||{home:0,sold:0};let s=`<div class="item"><b>${th('dv.title')}</b>`+(CAR.dvN?` ${chip(th('dv.n',{a:K.home,b:K.sold}),'#d8b888')}`:'');
  if(!J)return s+`<p>${th('dv.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('dv.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('dv.take'),()=>{dvTake();renderUI()},{k:'dvtake'})+'</div>';
  const T=SITE[J.town],L=J.tr[0],d=T?Math.round(Math.hypot(L.x-T.x,L.z-T.z)):0;return s+`<p>${th(J.amb?'dv.dealt':'dv.on',{town:siteName(J.town),d,s:Math.max(0,Math.round(DV_LIMIT-J.t))})}</p>`+(J.amb?'':B(th('dv.deal',{cr:nf(J.per*5)}),()=>{dvDeal();renderUI()},{k:'dvdeal'}))+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+dvHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='dvtruck')return d2(e,s);drawMesh(MESH.truck,model(e.x,e.y,e.z,e.a,0,0,1),[.85,.85,.8]);drawMesh(MESH.crate,model(e.x,e.y+2.6,e.z,e.a,0,0,1.2,.1,1.2),[.9,.2,.2])}}
