// ---------------------------------------------------------------- the stolen helicopter: someone has taken a helicopter from a town's pad and is running for the edge of the valley. Stay right on their tail until their nerve breaks and they put down, then land beside them for the arrest. They'll shout an offer across the radio to let them go
const hjOf=()=>CAR&&CAR.hj||null;
const HJ_SPD=34,HJ_AGL=80,HJ_NEAR=60,HJ_VERT=35,HJ_NERVE=30,HJ_ARREST=40,HJ_LIMIT=600;
function hjMake(){const T=pick(towns());if(!T)return null;const a=rnd(0,TAU);return{town:T.id,x:T.x,z:T.z,y:terrH(T.x,T.z)+HJ_AGL,hd:a,st:'offer',t:0,nerve:0,down:0,turn:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}
function hjStart(){if(hjOf())return null;const J=hjMake();if(!J)return null;CAR.hj=J;J.st='on';radio('ops','ops.hj_call',{town:siteName(J.town)});hjEnts();hjMarks();saveCareer();return J}
function hjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.hj2);const J=hjOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:J.down?'mark.hj_down':'mark.hj_thief',hj2:1})}
function hjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='hjheli');const J=hjOf();if(!J)return;G.ents.push({k:'hjheli',x:J.x,y:J.y,z:J.z,ry:J.hd})}
const hjOwner=J=>{const f=SITE[J.town]&&SITE[J.town].own;return FACS.includes(f)?f:null};
function hjArrest(){const J=hjOf();if(!J||!J.down)return'no';const cr=J.per*5,f=hjOwner(J);money(cr);addXP(22);deed('honor',1);addRep('auth',1,true);if(f)addRep(f,1,true);radio('ops','ops.hj_done',{cr:nf(cr)});logE('log.hj_done',{cr:nf(cr)});hjEnd('caught');return'ok'}
function hjCut(){const J=hjOf();if(!J||J.down)return'no';const cr=J.per*4;money(cr);deed('greed',1);addRep('auth',-2,true);radio('ops','ops.hj_cut',{cr:nf(cr)});logE('log.hj_cut',{cr:nf(cr)});hjEnd('paid');return'ok'}
function hjEnd(how){const J=hjOf();if(!J)return;if(how==='away')radio('ops','ops.hj_away');CAR.hjN=(CAR.hjN||0)+1;CAR.hjK=CAR.hjK||{caught:0,away:0,paid:0};if(CAR.hjK[how]!=null)CAR.hjK[how]++;CAR.hj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='hjheli');hjMarks();saveCareer()}
function hjAction(h){const J=hjOf();if(!J||!J.down||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;if(Math.hypot(h.x-J.x,h.z-J.z)<HJ_ARREST)return{k:'act.hj_arrest',v:{},fn:()=>hjArrest()};return null}
function updThief(dt){const J=hjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='hjheli'))hjEnts();J.t+=dt;if(J.t>=HJ_LIMIT&&!J.down){hjEnd('away');return}
  if(!J.down){J.turn-=dt;if(J.turn<=0){J.turn=rnd(4,9);J.tgt=J.hd+rnd(-1.2,1.2)}const dh=Math.atan2(Math.sin((J.tgt||J.hd)-J.hd),Math.cos((J.tgt||J.hd)-J.hd));J.hd+=clamp(dh,-.6*dt,.6*dt);
    J.x+=Math.cos(J.hd)*HJ_SPD*dt;J.z+=Math.sin(J.hd)*HJ_SPD*dt;const g=terrH(J.x,J.z);J.y+=(g+HJ_AGL-J.y)*Math.min(1,dt*1.5);
    if(Math.abs(J.x)>MAPR*.95||Math.abs(J.z)>MAPR*.95){hjEnd('away');return}
    const h=HL;if(h&&h.kind==='heli'&&h.alive&&!h.onGround){const d=Math.hypot(h.x-J.x,h.z-J.z);if(d<HJ_NEAR&&Math.abs(h.y-J.y)<HJ_VERT){J.nerve+=dt;G.prompt={k:'ui.hj_press',v:{pc:Math.round(J.nerve/HJ_NERVE*100)},age:0}}else{J.nerve=Math.max(0,J.nerve-dt*.3);if(d<400)G.prompt={k:'ui.hj_close',age:0}}}
    if(J.nerve>=HJ_NERVE){const s=landSpot(J.x,J.z,40)||{x:J.x,z:J.z};J.x=s.x;J.z=s.z;J.y=terrH(J.x,J.z);J.down=1;radio('ops','ops.hj_down');hjMarks();saveCareer()}}
  const e=G.ents.find(q=>q.k==='hjheli');if(e){e.x=J.x;e.y=J.y;e.z=J.z;e.ry=J.hd}if(Math.random()<.1)hjMarks()}
function hjDay(){if(hjOf())return;if(CAR.day>8&&Math.random()<.03)hjStart()}
function hjHTML(){const J=hjOf();if(!J&&!CAR.hjN)return'';const K=CAR.hjK||{caught:0,away:0,paid:0};let s=`<div class="item"><b>${th('hj.title')}</b>`+(CAR.hjN?` ${chip(th('hj.n',{a:K.caught,b:K.away,c:K.paid}),'#e0c8c8')}`:'');
  if(!J)return s+`<p>${th('hj.none')}</p></div>`;if(J.down)return s+`<p>${th('hj.down')}</p></div>`;
  return s+`<p>${th('hj.on',{town:siteName(J.town),pc:Math.round(J.nerve/HJ_NERVE*100),s:Math.max(0,Math.round(HJ_LIMIT-J.t))})}</p>`+B(th('hj.cut',{cr:nf(J.per*4)}),()=>{hjCut();renderUI()},{k:'hjcut'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+hjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='hjheli')return d2(e,s);const M=model(e.x,e.y,e.z,Math.atan2(Math.cos(e.ry),Math.sin(e.ry)),0,0,1);drawMesh(MESH.heli,M,[.6,.2,.2]);drawMesh(MESH.rotor,M4.mul(M,model(0,HUB,0,G.t*20,0,0,1)),[.15,.15,.15])}}
