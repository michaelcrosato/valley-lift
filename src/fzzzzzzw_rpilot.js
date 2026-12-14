// ---------------------------------------------------------------- the river pilot: a steamer is coming up the river toward the shoals, and its pilot fell ill. Pick up a new pilot in town and lower them onto the moving deck before the steamer reaches the shoals. A rival line will pay you to be late, so the steamer runs aground
const qpOf=()=>CAR&&CAR.qp||null;
const QP_V=5,QP_RUN=1800,QP_NEAR=6,QP_LO=4,QP_HI=14,QP_REL=2.5,QP_HOLD=4,QP_DECK=3,QP_LIMIT=1200;
function qpMake(){for(let k=0;k<30;k++){const z0=rnd(-MAPR*.2,MAPR*.6),zs=z0-QP_RUN;if(Math.abs(zs)>MAPR*.85)continue;const x0=riverX(z0),xs=riverX(zs);if(terrH(x0,z0)>WATER||terrH(xs,zs)>WATER)continue;
    let T=null,bd=1e9;for(const t of towns()){const d=Math.hypot(t.x-x0,t.z-z0);if(d<bd){bd=d;T=t}}if(!T)continue;
    return{town:T.id,z:z0,zs,st:'offer',t:0,aboard:0,hold:0,deal:false,ok:false,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
const qpBoat=J=>({x:riverX(J.z),z:J.z,y:WATER+QP_DECK});
function qpStart(){if(qpOf())return null;const J=qpMake();if(!J)return null;CAR.qp=J;radio('ops','ops.qp_call',{town:siteName(J.town)});qpMarks();saveCareer();return J}
function qpTake(){const J=qpOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.qp_take',{town:siteName(J.town),s:Math.round(QP_RUN/QP_V)});qpEnts();qpMarks();saveCareer();return'ok'}
function qpDeal(){const J=qpOf();if(!J||J.st!=='on'||J.deal||J.ok)return'no';J.deal=true;radio('pilot','pilot.qp_deal');saveCareer();return'ok'}
function qpBoard(h){const J=qpOf();if(!J||J.aboard||J.ok)return'no';if(h&&freeSeats(h)<1){radio('pilot','pilot.qp_full');return'full'}J.aboard=1;radio('pilot','pilot.qp_board');qpMarks();saveCareer();return'ok'}
function qpMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qp2);const J=qpOf();if(!J)return;const T=SITE[J.town],b=qpBoat(J);if(J.st!=='on'||!J.aboard){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.qp_town',qp2:1});if(J.st!=='on')return}
  G.marks.push({x:b.x,z:b.z,k:'mark.qp_boat',qp2:1,mv:1});G.marks.push({x:riverX(J.zs),z:J.zs,k:'mark.qp_shoal',qp2:1})}
function qpEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qpboat');const J=qpOf();if(!J||J.st!=='on')return;const b=qpBoat(J);G.ents.push({k:'qpboat',x:b.x,y:WATER,z:b.z,a:0})}
function qpDrop(){const J=qpOf();if(!J||!J.aboard)return'no';J.aboard=0;J.ok=true;const early=J.t<QP_RUN/QP_V/2;let cr=J.per*4;if(early)cr+=J.per;money(cr);addXP(18);deed('dare',1);addRep('corv',2,true);
  radio('ops',J.deal?'ops.qp_done_deal':'ops.qp_done',{cr:nf(cr)});logE('log.qp_done',{cr:nf(cr)});qpEnd('piloted');return'ok'}
function qpAground(){const J=qpOf();if(!J)return'no';if(J.deal){const cr=J.per*6;money(cr);deed('greed',1);addRep('corv',-3,true);radio('ops','ops.qp_sold',{cr:nf(cr)});logE('log.qp_sold',{cr:nf(cr)});qpEnd('aground');return'ok'}
  radio('ops','ops.qp_aground');addRep('corv',-1,true);qpEnd('late',true);return'ok'}
function qpEnd(how,quiet){const J=qpOf();if(!J)return;if(how==='late'&&!quiet)radio('ops','ops.qp_late');CAR.qpN=(CAR.qpN||0)+1;CAR.qpK=CAR.qpK||{piloted:0,aground:0,late:0};if(CAR.qpK[how]!=null)CAR.qpK[how]++;
  CAR.qp=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qpboat');qpMarks();saveCareer()}
function qpAction(h){const J=qpOf();if(!J||J.st!=='on'||J.aboard||J.ok||!h||h.kind!=='heli')return null;if(landedOK(h)&&atTown(h,J.town))return{k:'act.qp_board',v:{town:siteName(J.town)},fn:()=>qpBoard(h)};return null}
function updRPilot(dt){const J=qpOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='qpboat'))qpEnts();if(!G.marks.some(k=>k.qp2))qpMarks();J.t+=dt;if(J.t>=QP_LIMIT){qpEnd('late');return}
  J.z=Math.max(J.zs,J.z-QP_V*dt);const b=qpBoat(J),e=G.ents.find(x=>x.k==='qpboat');if(e){const nx=riverX(J.z-5);e.x=b.x;e.z=b.z;e.a=Math.atan2(nx-b.x,-5)}const mk=G.marks.find(k=>k.qp2&&k.k==='mark.qp_boat');if(mk){mk.x=b.x;mk.z=b.z}
  if(Math.random()<dt*6)emit(b.x,WATER+12,b.z+4,rnd(-.3,.3),rnd(2,3),rnd(-.3,.3),rnd(3,5),1.5,6,.2,.2,.22,.2,0,0);
  if(J.z<=J.zs){qpAground();return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive||!J.aboard)return;const d=Math.hypot(h.x-b.x,h.z-b.z);if(d>400)return;const up=h.y-b.y,rel=Math.hypot(h.vx,h.vz+QP_V);
  if(d<QP_NEAR&&up>=QP_LO&&up<=QP_HI&&rel<QP_REL&&!h.onGround){J.hold+=dt;G.prompt={k:'ui.qp_hold',v:{s:Math.max(0,Math.ceil(QP_HOLD-J.hold))},age:0};if(J.hold>=QP_HOLD)qpDrop()}
  else{J.hold=Math.max(0,J.hold-dt*2);G.prompt={k:'ui.qp_near',v:{d:Math.round(d),a:Math.round(up),r:rel.toFixed(1)},age:0}}}
function qpDay(){const J=qpOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qp=null;qpMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.035)qpStart()}
function qpHTML(){const J=qpOf();if(!J&&!CAR.qpN)return'';const K=CAR.qpK||{piloted:0,aground:0,late:0};let s=`<div class="item"><b>${th('qp.title')}</b>`+(CAR.qpN?` ${chip(th('qp.n',{a:K.piloted,b:K.aground,c:K.late}),'#c8d8e8')}`:'');
  if(!J)return s+`<p>${th('qp.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qp.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('qp.take'),()=>{qpTake();renderUI()},{k:'qptake'})+'</div>';
  s+=`<p>${th(J.aboard?'qp.on_aboard':'qp.on',{town:siteName(J.town),s:Math.max(0,Math.round((J.z-J.zs)/QP_V))})}</p>`;if(J.deal)return s+`<p>${th('qp.dealt')}</p></div>`;
  return s+B(th('qp.deal',{cr:nf(J.per*6)}),()=>{qpDeal();renderUI()},{k:'qpdeal'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qpHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.qp;return fs(h)-(J&&h===HL?J.aboard:0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='qpboat')return d2(e,s);drawMesh(MESH.crate,model(e.x,WATER+1.5,e.z,e.a,0,0,8,3,26),[.85,.82,.75]);drawMesh(MESH.crate,model(e.x,WATER+4,e.z+3,e.a,0,0,6,2.5,10),[.9,.9,.88]);
  drawMesh(MESH.pole,model(e.x,WATER+5,e.z+4,e.a,0,0,1.2,.8,1.2),[.2,.2,.22])}}
