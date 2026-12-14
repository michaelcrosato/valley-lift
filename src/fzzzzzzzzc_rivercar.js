// ---------------------------------------------------------------- the car in the river: a car has gone off the road into the river with the driver up on its roof. Hover low over the water to lift the driver, then hook the car on the long line and set it down on the bank. A man from the insurer pays more to see the car dropped in the deep pool downstream instead, where nobody will look at its brakes
const yqOf=()=>CAR&&CAR.yq||null;
const YQ_NEAR=8,YQ_LOW=15,YQ_SLOW=3,YQ_HOLD=3,YQ_ROPE=15,YQ_BANK=50,YQ_POOL=40,YQ_SET=25,YQ_LIMIT=1200;
function yqMake(){for(let k=0;k<60;k++){const z=rnd(-MAPR*.8,MAPR*.8),x=riverX(z);if(Math.abs(x)>MAPR*.85||terrH(x,z)>WATER-.5)continue;let bank=null;
    for(let i=0;i<24&&!bank;i++){const s=i%2?1:-1,d=rnd(50,220),bx=x+s*d,bz=z+rnd(-60,60);if(terrH(bx,bz)>WATER+1.5)bank={x:bx,z:bz}}if(!bank)continue;
    let pool=null;for(let i=0;i<20&&!pool;i++){const pz=z+(i%2?1:-1)*rnd(600,1100);if(Math.abs(pz)>MAPR*.9)continue;const px=riverX(pz);if(terrH(px,pz)<WATER-1)pool={x:px,z:pz}}if(!pool)continue;
    const tw=towns();let T=null,bd=1e9;for(const t of tw){const d=Math.hypot(t.x-bank.x,t.z-bank.z);if(d<bd){bd=d;T=t}}const own=T&&SITE[T.id]&&SITE[T.id].own;
    return{x,z,bank,pool,town:T?T.id:null,own:FACS.includes(own)?own:null,a:rnd(0,TAU),st:'offer',t:0,drv:0,hook:0,hold:0,sink:false,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function yqStart(){if(yqOf())return null;const J=yqMake();if(!J)return null;CAR.yq=J;radio('ops','ops.yq_call',{town:J.town?siteName(J.town):'?'});yqMarks();saveCareer();return J}
function yqTake(){const J=yqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.yq_take');yqEnts();yqMarks();saveCareer();return'ok'}
function yqSink(){const J=yqOf();if(!J||J.st!=='on'||J.sink)return'no';J.sink=true;radio('pilot','pilot.yq_sink');yqMarks();saveCareer();return'ok'}
function yqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.yq2);const J=yqOf();if(!J)return;if(J.st==='offer'){G.marks.push({x:J.x,z:J.z,k:'mark.yq_car',yq2:1});return}
  if(!J.hook){G.marks.push({x:J.x,z:J.z,k:'mark.yq_car',yq2:1});return}const P=J.sink?J.pool:J.bank;G.marks.push({x:P.x,z:P.z,k:J.sink?'mark.yq_pool':'mark.yq_bank',yq2:1})}
function yqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='yqcar');const J=yqOf();if(!J||J.st==='offer')return;G.ents.push({k:'yqcar',x:J.x,y:WATER-.8,z:J.z,a:J.a})}
function yqHover(h,x,z){return!h.onGround&&Math.hypot(h.x-x,h.z-z)<YQ_NEAR&&h.y-Math.max(WATER,terrH(h.x,h.z))<=YQ_LOW&&Math.hypot(h.vx||0,h.vy||0,h.vz||0)<YQ_SLOW}
function yqDone(h){const J=yqOf();if(!J||J.st!=='on'||!J.hook)return'no';
  if(J.sink){const cr=J.per*6;money(cr);deed('greed',1);if(J.own)addRep(J.own,-2,true);radio('ops','ops.yq_sunk',{cr:nf(cr)});logE('log.yq_sunk',{cr:nf(cr)});yqEnd('sunk');return'ok'}
  let cr=J.per*5;if(J.t<=420)cr+=J.per;money(cr);addXP(16);deed('mercy',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.yq_done',{cr:nf(cr)});logE('log.yq_done',{cr:nf(cr)});yqEnd('saved');return'ok'}
function yqEnd(how){const J=yqOf();if(!J)return;if(how==='late')radio('ops','ops.yq_late');CAR.yqN=(CAR.yqN||0)+1;CAR.yqK=CAR.yqK||{saved:0,sunk:0,late:0};if(CAR.yqK[how]!=null)CAR.yqK[how]++;
  CAR.yq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='yqcar');yqMarks();saveCareer()}
function updRiverCar(dt){const J=yqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='yqcar'))yqEnts();if(!G.marks.some(k=>k.yq2))yqMarks();J.t+=dt;
  if(J.t>=YQ_LIMIT){yqEnd('late');return}const h=HL,e=G.ents.find(x=>x.k==='yqcar');if(!h||h.kind!=='heli'||!h.alive)return;
  if(!J.hook){if(yqHover(h,J.x,J.z)){J.hold+=dt;G.prompt={k:J.drv?'ui.yq_hook':'ui.yq_lift',v:{s:Math.max(0,Math.ceil(YQ_HOLD-J.hold))},age:0};
      if(J.hold>=YQ_HOLD){J.hold=0;if(!J.drv){if(freeSeats(h)<1){radio('pilot','pilot.yq_full');return}J.drv=1;radio('ops','ops.yq_lifted')}else{J.hook=1;radio('ops',J.sink?'ops.yq_hooked_pool':'ops.yq_hooked');yqMarks()}saveCareer()}}else J.hold=0;return}
  if(e){const k=Math.min(1,dt*3);e.x+=(h.x-e.x)*k;e.z+=(h.z-e.z)*k;e.y=Math.max(Math.max(WATER-.8,terrH(e.x,e.z)),h.y-YQ_ROPE);e.a=Math.atan2(h.vx||0,h.vz||0)||e.a}
  const P=J.sink?J.pool:J.bank,d=Math.hypot(h.x-P.x,h.z-P.z);if(d>(J.sink?YQ_POOL:YQ_BANK))return;
  const agl=h.y-Math.max(WATER,terrH(h.x,h.z));G.prompt={k:J.sink?'ui.yq_pool':'ui.yq_set',v:{m:YQ_SET},age:0};if(agl<=YQ_SET&&Math.hypot(h.vx||0,h.vz||0)<4)yqDone(h)}
function yqDay(){const J=yqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.yq=null;yqMarks();saveCareer()}return}if(CAR.day>7&&Math.random()<.035)yqStart()}
function yqHTML(){const J=yqOf();if(!J&&!CAR.yqN)return'';const K=CAR.yqK||{saved:0,sunk:0,late:0};let s=`<div class="item"><b>${th('yq.title')}</b>`+(CAR.yqN?` ${chip(th('yq.n',{a:K.saved,b:K.sunk,c:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('yq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('yq.offer',{town:J.town?siteName(J.town):'?',cr:nf(J.per*5)})}</p>`+B(th('yq.take'),()=>{yqTake();renderUI()},{k:'yqtake'})+'</div>';
  const sl=Math.max(0,Math.round(YQ_LIMIT-J.t));s+=`<p>${th(!J.drv?'yq.on_lift':!J.hook?'yq.on_hook':J.sink?'yq.on_pool':'yq.on_bank',{h:YQ_LOW,s:sl})}</p>`;
  if(J.sink)return s+`<p>${th('yq.sinking')}</p></div>`;return s+B(th('yq.sink',{cr:nf(J.per*6)}),()=>{yqSink();renderUI()},{k:'yqsink'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+yqHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.yq;return fs(h)-(J&&J.st==='on'&&h===HL?J.drv:0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='yqcar')return d2(e,s);const J=yqOf();drawMesh(MESH.truck,model(e.x,e.y,e.z,e.a,0,J&&!J.hook?.25:0,.7,.6,.6),[.25,.35,.6]);
  if(J&&!J.drv)drawMesh(MESH.soldier,model(e.x,e.y+1.6,e.z,e.a,0,0,1,1,1),[.8,.6,.4]);
  if(J&&J.hook&&HL)drawMesh(MESH.pole,model(e.x,e.y+1.5,e.z,0,0,0,.15,Math.max(.1,(HL.y-e.y-1.5)/9),.15),[.2,.2,.2])}}
