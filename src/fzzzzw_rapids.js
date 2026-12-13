// ---------------------------------------------------------------- rapids rescues: a raft has flipped upriver and the people on it are being swept down toward the falls. Find the raft, match its drift, hover low over it and winch them up one at a time before the river takes them over the edge
const rfOf=()=>CAR&&CAR.rf||null;
const RF_V=6,RF_HOLD=3;
function rfMake(){for(let i=0;i<20;i++){const z0=rnd(-MAPR*.7,MAPR*.3),z1=z0+rnd(2000,2600),x0=riverX(z0),x1=riverX(z1);if(Math.abs(x0)>MAPR*.85||Math.abs(x1)>MAPR*.85||z1>MAPR*.88)continue;
    const n=2+(Math.random()<.5?1:0),per=Math.round((120+CAR.pilot.lvl*8)/10)*10;return{z:z0,fz:z1,n,left:n,aboard:0,lost:0,per,hold:0,st:'go'}}return null}
function rfX(J){return riverX(J.z)}
function rfStart(){if(rfOf())return null;const J=rfMake();if(!J)return null;CAR.rf=J;radio('ops','ops.rf_call',{count:J.n});rfMarks();if(G)G.rfSp=0;saveCareer();return J}
function rfMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rf2);const J=rfOf();if(J&&J.st==='go'){G.marks.push({x:rfX(J),z:J.z,k:'mark.rf',rf2:1});G.marks.push({x:riverX(J.fz),z:J.fz,k:'mark.rf_falls',rf2:1})}}
function rfSpawn(){if(!G)return;G.rfSp=1;G.ents=G.ents.filter(e=>e.k!=='rfraft'&&e.k!=='rffalls');const J=rfOf();if(!J||J.st!=='go')return;
  G.ents.push({k:'rfraft',x:rfX(J),z:J.z,y:WATER,n:J.left});G.ents.push({k:'rffalls',x:riverX(J.fz),z:J.fz,y:WATER})}
function rfLift(h){const J=rfOf();if(!J||J.st!=='go'||J.left<=0)return'no';if(h&&freeSeats(h)<1)return'seats';J.left--;J.aboard++;J.hold=0;radio('pilot','pilot.rf_up',{count:J.left});
  if(J.left<=0){J.st='carry';radio('ops','ops.rf_all')}rfMarks();rfSpawn();saveCareer();return'ok'}
function rfOver(){const J=rfOf();if(!J||J.st!=='go')return;J.lost+=J.left;J.left=0;radio('ops','ops.rf_over',{count:J.lost});logE('log.rf_lost',{count:J.lost});
  if(J.aboard>0)J.st='carry';else rfClose();rfMarks();rfSpawn();saveCareer()}
function rfHand(){const J=rfOf();if(!J||J.st!=='carry'||!J.aboard)return 0;const cr=J.aboard*J.per+(J.lost?0:Math.round(J.per*.5));money(cr);addRep('relief',J.lost?1:2,true);if(!J.lost)deed('dare');
  radio('ops','ops.rf_paid',{count:J.aboard,cr:nf(cr)});logE('log.rf_saved',{count:J.aboard,cr:nf(cr)});rfClose();return cr}
function rfClose(){CAR.rf=null;CAR.rfN=(CAR.rfN||0)+1;rfMarks();rfSpawn();saveCareer()}
function rfAction(h){const J=rfOf();if(!J||J.st!=='carry'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(where()==='base'||towns().some(T=>atTown(h,T.id)))return{k:'act.rf_hand',v:{count:J.aboard},fn:()=>rfHand()};return null}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.rf;return fs(h)-(J?J.aboard:0)}}
function updRapids(dt){const J=rfOf();if(!J||!G||state!=='play')return;if(!G.rfSp)rfSpawn();if(J.st!=='go')return;
  const v=RF_V*(wevOn&&wevOn('storm')?1.4:1);J.z+=v*dt;const x=rfX(J);const e=G.ents.find(e=>e.k==='rfraft');if(e){e.x=x;e.z=J.z;e.n=J.left;e.bob=(e.bob||0)+dt}
  if(J.z>=J.fz){rfOver();return}if(!G.marks.some(k=>k.rf2))rfMarks();else{const m=G.marks.find(k=>k.rf2&&k.k==='mark.rf');if(m){m.x=x;m.z=J.z}}
  const h=HL;if(!h||h.kind!=='heli'||h.onGround)return;const d=Math.hypot(x-h.x,J.z-h.z);if(d>40)return;const agl=h.y-Math.max(terrH(h.x,h.z),WATER),rv=Math.hypot(h.vx,h.vz-v);
  if(agl>30){J.hold=0;G.prompt={k:'ui.rf_low',age:0};return}if(rv>4||d>14){J.hold=0;G.prompt={k:'ui.rf_match',age:0};return}
  if(freeSeats(h)<1){J.hold=0;G.prompt={k:'ui.rf_seats',age:0};return}
  J.hold+=dt;G.prompt={k:'ui.rf_winch',v:{p:Math.min(100,Math.round(J.hold/RF_HOLD*100))},age:0};if(J.hold>=RF_HOLD)rfLift(h)}
function rfDay(){if(rfOf())return;if(seasonOf&&seasonOf()==='winter')return;if(CAR.day>3&&Math.random()<(seasonOf&&seasonOf()==='spring'?.07:.04))rfStart()}
function rfHTML(){const J=rfOf();if(!J&&!CAR.rfN)return'';let s=`<div class="item"><b>${th('rf.title')}</b>`+(CAR.rfN?` ${chip(th('rf.n',{count:CAR.rfN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('rf.none')}</p></div>`;
  if(J.st==='carry')return s+`<p>${th('rf.carry',{count:J.aboard})}</p></div>`;
  const secs=Math.max(0,Math.round((J.fz-J.z)/RF_V));return s+`<p>${th('rf.go',{count:J.left,s:secs})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+rfHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='rfraft'){const b=Math.sin((e.bob||0)*3)*.25,r=(e.bob||0)*.4;drawMesh(MESH.crate,model(e.x,e.y+b,e.z,r,0,0,4,.5,2.4),[.85,.35,.15]);
    for(let i=0;i<e.n;i++)drawMesh(MESH.soldier,model(e.x-1.2+i*1.2,e.y+.4+b,e.z,r,0,0,1));return}
  if(e.k==='rffalls'){for(let i=0;i<6;i++)drawMesh(MESH.crate,model(e.x-25+i*10,e.y-.5,e.z,0,0,0,3,.6,3),[.9,.95,1]);return}return d2(e,s)}}
