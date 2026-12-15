// ---------------------------------------------------------------- the loose bear: a bear has broken out of a travelling menagerie and is wandering the hills. Hold steady near it so the keeper can put a sleep dart in it, land beside it while it sleeps, and fly it back. A hunting lodge will pay more for it, and the keeper will not forget
const cqOf=()=>CAR&&CAR.cq||null;
const CQ_DART=40,CQ_AGL=30,CQ_V=5,CQ_AIM=2,CQ_SLEEP=120,CQ_LOAD=15,CQ_TOWN=60,CQ_PANIC=120,CQ_WALK=1.5,CQ_LIMIT=900;
function cqMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(500,1100),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.8||Math.abs(z)>MAPR*.8)continue;
    if(terrH(x,z)<WATER+3)continue;let L=null,ld=-1;for(const U of tw){if(U.id===T.id)continue;const d=Math.hypot(U.x-x,U.z-z);if(d>ld){ld=d;L=U}}if(!L)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,lodge:L.id,x,z,hd:Math.random()*TAU,own:FACS.includes(own)?own:null,st:'offer',ph:'loose',t:0,aim:0,sleep:0,panic:{},darts:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function cqStart(){if(cqOf())return null;const J=cqMake();if(!J)return null;CAR.cq=J;radio('ops','ops.cq_call',{town:siteName(J.town)});cqMarks();saveCareer();return J}
function cqTake(){const J=cqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.cq_take',{town:siteName(J.town)});cqEnts();cqMarks();saveCareer();return'ok'}
function cqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.cq2);const J=cqOf();if(!J)return;if(J.st==='on'&&J.ph==='held'){const T=SITE[J.town],L=SITE[J.lodge];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.cq_keeper',cq2:1});if(L)G.marks.push({x:L.x,z:L.z,k:'mark.cq_lodge',cq2:1})}
  else G.marks.push({x:J.x,z:J.z,k:'mark.cq_bear',cq2:1})}
function cqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='cqbear');const J=cqOf();if(!J||J.st!=='on'||J.ph==='held')return;G.ents.push({k:'cqbear',x:J.x,y:terrH(J.x,J.z),z:J.z})}
function cqLoad(){const J=cqOf();if(!J||J.ph!=='asleep')return'no';J.ph='held';addXP(3);radio('pilot','pilot.cq_load');cqEnts();cqMarks();saveCareer();return'ok'}
function cqKeeper(){const J=cqOf();if(!J||J.ph!=='held')return'no';let cr=J.per*5;if(!Object.keys(J.panic).length)cr+=J.per;money(cr);deed('mercy',1);if(J.own)addRep(J.own,1,true);addXP(8);radio('ops','ops.cq_back',{cr:nf(cr)});logE('log.cq_back',{cr:nf(cr)});cqEnd('back');return'ok'}
function cqSell(){const J=cqOf();if(!J||J.ph!=='held')return'no';const cr=J.per*7;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-2,true);addXP(4);radio('ops','ops.cq_sold',{cr:nf(cr),town:siteName(J.lodge)});logE('log.cq_sold',{cr:nf(cr)});cqEnd('sold');return'ok'}
function cqAction(h){const J=cqOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;
  if(J.ph==='asleep'&&Math.hypot(h.x-J.x,h.z-J.z)<CQ_LOAD)return{k:'act.cq_load',v:{},fn:()=>cqLoad()};if(J.ph!=='held')return null;
  const T=SITE[J.town],L=SITE[J.lodge];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<CQ_TOWN)return{k:'act.cq_keeper',v:{},fn:()=>cqKeeper()};if(L&&Math.hypot(h.x-L.x,h.z-L.z)<CQ_TOWN)return{k:'act.cq_sell',v:{},fn:()=>cqSell()};return null}
function cqEnd(how){CAR.cqN=(CAR.cqN||0)+1;CAR.cqK=CAR.cqK||{back:0,sold:0,lost:0};if(CAR.cqK[how]!=null)CAR.cqK[how]++;CAR.cq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='cqbear');cqMarks();saveCareer()}
function updBear(dt){const J=cqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.cq2))cqMarks();if(J.ph!=='held'&&!G.ents.some(e=>e.k==='cqbear'))cqEnts();J.t+=dt;
  if(J.t>CQ_LIMIT){if(J.own)addRep(J.own,-1,true);radio('ops','ops.cq_lost');cqEnd('lost');return}if(J.ph==='held')return;
  if(J.ph==='asleep'){J.sleep-=dt;if(J.sleep<=0){J.ph='loose';radio('pilot','pilot.cq_woke')}return}
  J.hd+=rnd(-.4,.4)*dt;let nx=J.x+Math.cos(J.hd)*CQ_WALK*dt,nz=J.z+Math.sin(J.hd)*CQ_WALK*dt;if(terrH(nx,nz)<WATER+2||Math.abs(nx)>MAPR*.9||Math.abs(nz)>MAPR*.9){J.hd+=Math.PI;nx=J.x;nz=J.z}J.x=nx;J.z=nz;
  const b=G.ents.find(e=>e.k==='cqbear');if(b){b.x=J.x;b.z=J.z;b.y=terrH(J.x,J.z);b.ry=J.hd}const mk=G.marks.find(k=>k.cq2);if(mk){mk.x=J.x;mk.z=J.z}
  for(const T of towns()){if(!J.panic[T.id]&&Math.hypot(T.x-J.x,T.z-J.z)<CQ_PANIC){J.panic[T.id]=1;const o=SITE[T.id]&&SITE[T.id].own;if(FACS.includes(o))addRep(o,-1,true);radio('ops','ops.cq_panic',{town:siteName(T.id)})}}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive){J.aim=0;return}const d=Math.hypot(h.x-J.x,h.z-J.z),agl=h.y-terrH(h.x,h.z),v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(d<CQ_DART&&agl<CQ_AGL&&v<CQ_V){J.aim+=dt;G.prompt={k:'ui.cq_aim',v:{s:Math.max(0,Math.ceil(CQ_AIM-J.aim))},age:0};if(J.aim>=CQ_AIM){J.aim=0;J.darts++;J.ph='asleep';J.sleep=CQ_SLEEP;addXP(2);radio('pilot','pilot.cq_dart',{s:CQ_SLEEP})}return}
  J.aim=0;if(d<CQ_DART*3)G.prompt={k:'ui.cq_close',v:{d:Math.round(d)},age:0}}
function cqDay(){const J=cqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.cq=null;cqMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)cqStart()}
function cqHTML(){const J=cqOf();if(!J&&!CAR.cqN)return'';const K=CAR.cqK||{back:0,sold:0,lost:0};let s=`<div class="item"><b>${th('cq.title')}</b>`+(CAR.cqN?` ${chip(th('cq.n',{a:K.back,b:K.sold,c:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('cq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('cq.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('cq.take'),()=>{cqTake();renderUI()},{k:'cqtake'})+'</div>';
  return s+`<p>${th('cq.'+J.ph,{town:siteName(J.town),lodge:siteName(J.lodge),s:Math.max(0,Math.ceil(J.sleep)),m:Math.max(0,Math.ceil((CQ_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+cqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='cqbear')return d2(e,s);const J=cqOf(),z=J&&J.ph==='asleep';drawMesh(MESH.mule,model(e.x,e.y+(z?-.5:0),e.z,e.ry||0,z?Math.PI/2:0,0,1.3,z?.8:1.1,1.3),[.3,.2,.12])}}
