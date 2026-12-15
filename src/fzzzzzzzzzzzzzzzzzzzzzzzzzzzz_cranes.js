// ---------------------------------------------------------------- the orphan cranes: a wildlife centre hand-raised a brood of young cranes that never learned the way south. They will follow the helicopter like a parent bird if you fly steady, not too fast and not too slow, all the way to the winter marsh. A collector would pay more to have them flown to a private pen
const qjOf=()=>CAR&&CAR.qj||null;
const QJ_N=8,QJ_LEAD=90,QJ_VLO=8,QJ_VHI=16,QJ_ALO=30,QJ_AHI=120,QJ_DRIFT=4,QJ_MARSH=80,QJ_TOWN=60,QJ_LIMIT=1200;
function qjMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<120;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(2000,3000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    if(k<60&&terrH(x,z)>WATER+15)continue;let C=null,cd=1e9;for(const U of tw){if(U.id===T.id)continue;const d=Math.hypot(U.x-T.x,U.z-T.z);if(d<cd){cd=d;C=U}}if(!C)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,coll:C.id,mx:x,mz:z,bx:T.x,by:terrH(T.x,T.z)+5,bz:T.z,n:QJ_N,own:FACS.includes(own)?own:null,st:'offer',ph:'centre',t:0,off:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function qjStart(){if(qjOf())return null;const J=qjMake();if(!J)return null;CAR.qj=J;radio('ops','ops.qj_call',{town:siteName(J.town)});qjMarks();saveCareer();return J}
function qjTake(){const J=qjOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.qj_take',{town:siteName(J.town)});qjEnts();qjMarks();saveCareer();return'ok'}
function qjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qj2);const J=qjOf();if(!J)return;if(J.st==='on'&&J.ph==='lead'){G.marks.push({x:J.mx,z:J.mz,k:'mark.qj_marsh',qj2:1});const C=SITE[J.coll];if(C)G.marks.push({x:C.x,z:C.z,k:'mark.qj_pen',qj2:1})}
  else{const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.qj_centre',qj2:1})}}
function qjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qjbird');const J=qjOf();if(!J||J.st!=='on'||J.ph!=='lead')return;for(let i=0;i<J.n;i++)G.ents.push({k:'qjbird',i,x:J.bx,y:J.by,z:J.bz,ph:Math.random()*TAU})}
function qjLift(){const J=qjOf();if(!J||J.ph!=='centre')return'no';J.ph='lead';J.bx=HL?HL.x:J.bx;J.bz=HL?HL.z:J.bz;J.by=HL?HL.y+5:J.by;addXP(2);radio('pilot','pilot.qj_lift');qjEnts();qjMarks();saveCareer();return'ok'}
function qjFinish(how){const J=qjOf();if(!J)return;if(how==='marsh'){let cr=Math.round(J.per*6*J.n/QJ_N/10)*10;if(J.n===QJ_N)cr+=J.per;money(cr);deed('mercy',1);if(J.own)addRep(J.own,1,true);addXP(4+J.n);radio('ops','ops.qj_marsh',{n:J.n,cr:nf(cr)});logE('log.qj_marsh',{n:J.n,cr:nf(cr)})}
  else{const cr=Math.round(J.per*8*J.n/QJ_N/10)*10;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-2,true);addXP(3);radio('ops','ops.qj_pen',{n:J.n,cr:nf(cr)});logE('log.qj_pen',{n:J.n,cr:nf(cr)})}qjEnd(how)}
function qjSell(){const J=qjOf();if(!J||J.ph!=='lead'||J.n<1)return'no';qjFinish('pen');return'ok'}
function qjAction(h){const J=qjOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;if(J.ph==='centre'){const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<QJ_TOWN)return{k:'act.qj_lift',v:{},fn:()=>qjLift()};return null}
  const C=SITE[J.coll];if(C&&Math.hypot(h.x-C.x,h.z-C.z)<QJ_TOWN&&Math.hypot(J.bx-h.x,J.bz-h.z)<QJ_LEAD*2)return{k:'act.qj_sell',v:{n:J.n},fn:()=>qjSell()};return null}
function qjEnd(how){CAR.qjN=(CAR.qjN||0)+1;CAR.qjK=CAR.qjK||{marsh:0,pen:0,lost:0};if(CAR.qjK[how]!=null)CAR.qjK[how]++;CAR.qj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qjbird');qjMarks();saveCareer()}
function updCranes(dt){const J=qjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.qj2))qjMarks();if(J.ph==='lead'&&!G.ents.some(e=>e.k==='qjbird'))qjEnts();J.t+=dt;
  if(J.t>QJ_LIMIT||(J.ph==='lead'&&J.n<1)){if(J.own)addRep(J.own,-1,true);radio('ops','ops.qj_lost');qjEnd('lost');return}if(J.ph!=='lead')return;
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const v=Math.hypot(h.vx||0,h.vz||0),hd=v>.5?Math.atan2(h.vz,h.vx):0,tx=h.x-Math.cos(hd)*30,tz=h.z-Math.sin(hd)*30,ty=h.y-3;
  const dx=tx-J.bx,dz=tz-J.bz,dy=ty-J.by,d=Math.hypot(dx,dz,dy),s=Math.min(d,QJ_VHI*dt);if(d>0){J.bx+=dx/d*s;J.bz+=dz/d*s;J.by+=dy/d*s}
  G.ents.filter(e=>e.k==='qjbird').forEach((e,i)=>{const a=i*.8,r=6+i*1.5;e.x=J.bx-Math.cos(hd)*r+Math.cos(hd+Math.PI/2)*(i%2?1:-1)*r*.6;e.z=J.bz-Math.sin(hd)*r+Math.sin(hd+Math.PI/2)*(i%2?1:-1)*r*.6;e.y=J.by+Math.sin(J.t*3+a)*.6;e.ry=hd});
  if(Math.hypot(J.bx-J.mx,J.bz-J.mz)<QJ_MARSH&&J.by-Math.max(terrH(J.bx,J.bz),WATER)<80){qjFinish('marsh');return}
  const gap=Math.hypot(h.x-J.bx,h.z-J.bz),agl=h.y-terrH(h.x,h.z);let bad=null;if(landedOK(h)||v<1)bad=null;else if(gap>QJ_LEAD*1.5)bad='ui.qj_gap';else if(v>QJ_VHI)bad='ui.qj_fast';else if(v<QJ_VLO)bad='ui.qj_slow';else if(agl<QJ_ALO||agl>QJ_AHI)bad='ui.qj_alt';
  if(bad){J.off+=dt;if(J.off>=QJ_DRIFT){J.off=0;J.n--;radio('pilot','pilot.qj_drift',{n:J.n});const b=G.ents.filter(e=>e.k==='qjbird');if(b.length){const e=b[b.length-1];G.ents=G.ents.filter(x=>x!==e)}}G.prompt={k:bad,v:{n:J.n},age:0};return}
  J.off=Math.max(0,J.off-dt);G.prompt={k:'ui.qj_ok',v:{n:J.n,d:Math.round(Math.hypot(h.x-J.mx,h.z-J.mz))},age:0}}
function qjDay(){const J=qjOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qj=null;qjMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)qjStart()}
function qjHTML(){const J=qjOf();if(!J&&!CAR.qjN)return'';const K=CAR.qjK||{marsh:0,pen:0,lost:0};let s=`<div class="item"><b>${th('qj.title')}</b>`+(CAR.qjN?` ${chip(th('qj.n',{a:K.marsh,b:K.pen,c:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qj.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qj.offer',{town:siteName(J.town),cr:nf(J.per*7)})}</p>`+B(th('qj.take'),()=>{qjTake();renderUI()},{k:'qjtake'})+'</div>';
  return s+`<p>${th('qj.'+J.ph,{town:siteName(J.town),coll:siteName(J.coll),n:J.n,m:Math.max(0,Math.ceil((QJ_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='qjbird')return d2(e,s);const f=Math.sin((CAR&&CAR.qj?CAR.qj.t:0)*6+(e.ph||0));drawMesh(MESH.ball,model(e.x,e.y,e.z,-(e.ry||0),0,0,1.2,.4,.4),[.85,.85,.82]);drawMesh(MESH.crate,model(e.x,e.y+f*.3,e.z,-(e.ry||0),0,f*.4,.4,.05,2.2),[.8,.8,.78])}}
