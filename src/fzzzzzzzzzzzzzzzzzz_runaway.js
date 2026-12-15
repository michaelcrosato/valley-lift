// ---------------------------------------------------------------- the runaway balloon: a hot-air balloon tore loose from its moorings with a child alone in the basket, and the wind is carrying it off over the hills. Match its drift, hold close above the basket while your crew catches the trailing rope, then tow it down gently and set the basket on the ground
const vjOf=()=>CAR&&CAR.vj||null;
const VJ_ROPE=10,VJ_R=8,VJ_LO=6,VJ_HI=16,VJ_REL=3,VJ_GRAB=5,VJ_FAST=25,VJ_SINK=4,VJ_STRAIN=30,VJ_EASE=10,VJ_SETLO=10,VJ_SETHI=14,VJ_SET=3,VJ_LIMIT=600;
function vjMake(){const tw=towns();for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,x=T.x+Math.cos(a)*300,z=T.z+Math.sin(a)*300;if(Math.abs(x)>MAPR*.8||Math.abs(z)>MAPR*.8)continue;
    const W=windOf(),wa=(W&&isFinite(W.a))?W.a:Math.random()*TAU,sp=rnd(3,5),own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,x,y:Math.max(terrH(x,z),WATER)+150,z,vx:Math.cos(wa)*sp,vz:Math.sin(wa)*sp,vy:.8,own:FACS.includes(own)?own:null,st:'offer',ph:'drift',t:0,hold:0,strain:0,snaps:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function vjStart(){if(vjOf())return null;const J=vjMake();if(!J)return null;CAR.vj=J;J.st='on';radio('ops','ops.vj_call',{town:siteName(J.town)});vjEnts();vjMarks();saveCareer();return J}
function vjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.vj2);const J=vjOf();if(!J||J.ph!=='drift')return;G.marks.push({x:J.x,z:J.z,k:'mark.vj_ball',vj2:1})}
function vjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='vjball');const J=vjOf();if(!J)return;G.ents.push({k:'vjball',x:J.x,y:J.y,z:J.z})}
function vjEnd(how){CAR.vjN=(CAR.vjN||0)+1;CAR.vjK=CAR.vjK||{saved:0,lost:0};if(CAR.vjK[how]!=null)CAR.vjK[how]++;CAR.vj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='vjball');vjMarks();saveCareer()}
function updRunaway(dt){const J=vjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='vjball'))vjEnts();J.t+=dt;
  if(J.t>VJ_LIMIT){if(J.own)addRep(J.own,-1,true);radio('ops','ops.vj_lost');vjEnd('lost');return}const h=HL,live=h&&h.kind==='heli'&&h.alive,b=G.ents.find(e=>e.k==='vjball');
  if(J.ph==='drift'){J.x+=J.vx*dt;J.z+=J.vz*dt;J.y=Math.max(J.y+J.vy*dt,Math.max(terrH(J.x,J.z),WATER)+20);if(b){b.x=J.x;b.y=J.y;b.z=J.z}J.mk=(J.mk||0)+dt;if(J.mk>2){J.mk=0;vjMarks()}if(!live)return;
    const d=Math.hypot(h.x-J.x,h.z-J.z),dy=h.y-J.y,rel=Math.hypot((h.vx||0)-J.vx,(h.vz||0)-J.vz);
    if(d<VJ_R&&dy>=VJ_LO&&dy<=VJ_HI&&rel<VJ_REL){J.hold+=dt;G.prompt={k:'ui.vj_grab',v:{s:Math.max(0,Math.ceil(VJ_GRAB-J.hold))},age:0};if(J.hold>=VJ_GRAB){J.ph='tow';J.hold=0;J.strain=0;addXP(4);radio('pilot','pilot.vj_got');vjMarks();saveCareer()}return}
    J.hold=0;if(d<200)G.prompt={k:'ui.vj_match',v:{lo:VJ_LO,hi:VJ_HI},age:0};return}
  if(!live)return;J.x=h.x;J.z=h.z;J.y=Math.max(h.y-VJ_ROPE,Math.max(terrH(h.x,h.z),WATER));if(b){b.x=J.x;b.y=J.y;b.z=J.z}
  const hv=Math.hypot(h.vx||0,h.vz||0);if(hv>VJ_FAST||(h.vy||0)<-VJ_SINK){J.strain+=VJ_STRAIN*dt;G.prompt={k:'ui.vj_strain',v:{p:Math.min(100,Math.round(J.strain))},age:0};
    if(J.strain>=100){J.snaps++;J.ph='drift';J.strain=0;J.vx=(h.vx||0)*.3;J.vz=(h.vz||0)*.3;J.vy=.8;radio('pilot','pilot.vj_snap');vjMarks();saveCareer()}return}
  J.strain=Math.max(0,J.strain-VJ_EASE*dt);const agl=h.y-Math.max(terrH(h.x,h.z),WATER),v=Math.hypot(hv,h.vy||0);
  if(agl>=VJ_SETLO&&agl<=VJ_SETHI&&v<2&&terrH(h.x,h.z)>WATER){J.hold+=dt;G.prompt={k:'ui.vj_down',v:{s:Math.max(0,Math.ceil(VJ_SET-J.hold))},age:0};
    if(J.hold>=VJ_SET){let cr=J.per*4;if(!J.snaps)cr+=J.per;money(cr);deed('mercy',1);if(J.own)addRep(J.own,1,true);addXP(10);radio('ops','ops.vj_saved',{cr:nf(cr),town:siteName(J.town)});logE('log.vj',{cr:nf(cr)});vjEnd('saved')}return}
  J.hold=0;G.prompt={k:'ui.vj_tow',v:{lo:VJ_SETLO,hi:VJ_SETHI},age:0}}
function vjDay(){if(vjOf())return;if(CAR.day>6&&Math.random()<.02)vjStart()}
function vjHTML(){const J=vjOf();if(!J&&!CAR.vjN)return'';const K=CAR.vjK||{saved:0,lost:0};let s=`<div class="item"><b>${th('vj.title')}</b>`+(CAR.vjN?` ${chip(th('vj.n',{a:K.saved,b:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('vj.none')}</p></div>`;return s+`<p>${th('vj.'+J.ph,{town:siteName(J.town),m:Math.max(0,Math.ceil((VJ_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+vjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='vjball')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y+.6,e.z,0,0,0,.8,.6,.8),[.55,.4,.25]);
  drawMesh(MESH.ball,model(e.x,e.y+9,e.z,0,0,0,6,7,6),[.95,.6,.15]);drawMesh(MESH.ball,model(e.x,e.y+9.5,e.z,0,0,0,6.1,2,6.1),[.8,.15,.15])}}
