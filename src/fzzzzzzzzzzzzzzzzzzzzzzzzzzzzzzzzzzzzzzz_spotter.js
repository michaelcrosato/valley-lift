// ---------------------------------------------------------------- the gun spotter: an outfit's field guns can't see the enemy depot they're shelling. Find a perch with a clear view of the target, watch where each shell lands and walk the fall of shot onto it. Climb too high near the target and its gunners see you first
const qdOf=()=>CAR&&CAR.qd||null;
const QD_MIN=800,QD_MAX=2500,QD_GAP=20,QD_ERR=300,QD_HIT=25,QD_ROUNDS=10,QD_TALL=150,QD_SEE=.04,QD_HURT=15,QD_LIMIT=1200;
function qdMake(){const tw=towns(),fs=FACS.filter(f=>f!=='relief');for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const own=SITE[T.id]&&SITE[T.id].own,emp=fs.includes(own)?own:pick(fs),foe=pick(fs.filter(f=>f!==emp));if(!foe)continue;
    const a=Math.random()*TAU,r=rnd(2500,4000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<WATER+3)continue;
    return{town:T.id,emp,foe,x,z,y:terrH(x,z),st:'offer',t:0,next:QD_GAP,err:QD_ERR,obs:0,fired:0,seen:0,hurtT:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function qdStart(){if(qdOf())return null;const J=qdMake();if(!J)return null;CAR.qd=J;radio('ops','ops.qd_call',{town:siteName(J.town),emp:facName(J.emp),foe:facName(J.foe)});qdMarks();saveCareer();return J}
function qdTake(){const J=qdOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.qd_take',{foe:facName(J.foe)});qdEnts();qdMarks();saveCareer();return'ok'}
function qdMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qd2);const J=qdOf();if(!J)return;if(J.st!=='on'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.qd_guns',qd2:1});return}G.marks.push({x:J.x,z:J.z,k:'mark.qd_target',qd2:1})}
function qdEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qddepot');const J=qdOf();if(!J||J.st!=='on')return;G.ents.push({k:'qddepot',x:J.x,y:J.y,z:J.z,dead:0})}
function qdLOS(J,x,y,z){const d=Math.hypot(x-J.x,z-J.z);if(d<QD_MIN||d>QD_MAX)return false;for(let i=1;i<20;i++){const f=i/20,px=x+(J.x-x)*f,pz=z+(J.z-z)*f,py=y+(J.y+2-y)*f;if(py<terrH(px,pz)+1)return false}return true}
function qdFinish(how){const J=qdOf();if(!J)return;let cr=0;if(how==='hit'){cr=J.per*5;if(J.fired<=6)cr+=J.per;deed('ruth',1);addRep(J.emp,2,true);addRep(J.foe,-2,true);addXP(6)}else{cr=J.per;addXP(1)}money(cr);
  radio('ops','ops.qd_'+how,{foe:facName(J.foe),cr:nf(cr)});logE('log.qd',{foe:facName(J.foe),cr:nf(cr)});qdEnd(how)}
function qdEnd(how){CAR.qdN=(CAR.qdN||0)+1;CAR.qdK=CAR.qdK||{hit:0,dry:0};if(CAR.qdK[how]!=null)CAR.qdK[how]++;CAR.qd=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qddepot');qdMarks();saveCareer()}
function updSpotter(dt){const J=qdOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.qd2))qdMarks();if(!G.ents.some(e=>e.k==='qddepot'))qdEnts();J.t+=dt;if(J.t>QD_LIMIT){qdFinish('dry');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z),agl=h.y-Math.max(terrH(h.x,h.z),WATER),los=qdLOS(J,h.x,h.y,h.z);
  if(d<QD_MAX&&agl>QD_TALL&&los)J.seen=Math.min(1,J.seen+QD_SEE*dt);else J.seen=Math.max(0,J.seen-QD_SEE*.5*dt);
  if(J.seen>=1){J.hurtT-=dt;if(J.hurtT<=0){J.hurtT=5;hurt(h,QD_HURT,'fire');radio('pilot','pilot.qd_fire')}}
  if(!J.ready){if(los){J.ready=1;J.next=QD_GAP;radio('pilot','pilot.qd_ready')}else{G.prompt={k:'ui.qd_find',v:{d:Math.round(d)},age:0};return}}
  J.next-=dt;if(J.next<=0){J.next=QD_GAP;J.fired++;const a=Math.random()*TAU,ix=J.x+Math.cos(a)*J.err,iz=J.z+Math.sin(a)*J.err;if(typeof emit==='function')for(let i=0;i<20;i++)emit(ix,terrH(ix,iz)+1,iz,rnd(-6,6),rnd(4,14),rnd(-6,6),1.5,2,6,.35,.3,.25,.5,2,9);
    if(los){J.obs++;J.err*=.5;radio('pilot','pilot.qd_obs',{m:Math.round(J.err)})}else radio('ops','ops.qd_blind');
    if(J.err<QD_HIT){const e=G.ents.find(e=>e.k==='qddepot');if(e)e.dead=1;qdFinish('hit');return}if(J.fired>=QD_ROUNDS){qdFinish('dry');return}}
  G.prompt={k:J.seen>.5?'ui.qd_seen':los?'ui.qd_view':'ui.qd_noview',v:{s:Math.ceil(J.next),r:QD_ROUNDS-J.fired,p:Math.round(J.seen*100)},age:0}}
function qdDay(){const J=qdOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qd=null;qdMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)qdStart()}
function qdHTML(){const J=qdOf();if(!J&&!CAR.qdN)return'';const K=CAR.qdK||{hit:0,dry:0};let s=`<div class="item"><b>${th('qd.title')}</b>`+(CAR.qdN?` ${chip(th('qd.n',{a:K.hit,b:K.dry}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qd.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qd.offer',{emp:facName(J.emp),foe:facName(J.foe),cr:nf(J.per*5)})}</p>`+B(th('qd.take'),()=>{qdTake();renderUI()},{k:'qdtake'})+'</div>';
  return s+`<p>${th('qd.on',{foe:facName(J.foe),r:QD_ROUNDS-J.fired,m:Math.round(J.err)})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qdHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='qddepot')return d2(e,s);const t=e.dead?[.15,.13,.12]:[.4,.42,.3];for(let i=0;i<4;i++)drawMesh(MESH.crate,model(e.x+(i%2?4:-4),e.y,e.z+(i<2?3:-3),.3*i,0,0,2.4),t);drawMesh(MESH.tent,model(e.x,e.y,e.z+9,0,0,0,1.5),t)}}
